import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { flowingLayout } from '@/shared/models/wheel';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { surface } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/paint';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

afterEach(cleanup);

it('shares a cached surface by geometry and palette while keeping SVG IDs local', async () => {
  const wide = surface(flowingLayout(flowingTree, false));
  expect(wide).toBe(surface(flowingLayout(flowingTree, false)));
  expect(wide).not.toBe(surface(flowingLayout(flowingTree, true)));

  const { container } = render(
    <>
      <AromaCircle face="flowing" width={300} aromaTree={flowingTree} miniature />
      <AromaCircle face="flowing" width={300} aromaTree={flowingTree} projection />
    </>,
  );
  const ids = Array.from(container.querySelectorAll('[id]'), (node) => node.id);
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
  expect(container.querySelectorAll('[role=button]')).toHaveLength(0);
  expect(container.querySelectorAll('[data-projection=true] [data-ring=outer]')).toHaveLength(128);
});

it.each(['en', 'ua', 'cs'])(
  'keeps the %s hierarchy legible without canvas and across the compact boundary',
  async (language) => {
    await i18n.changeLanguage(language);
    const model = flowingLayout(flowingTree, false);
    const groups = model.families.flatMap((position) => position.parts);
    const pick = vi.fn();

    function view(width: number) {
      return (
        <FlowingProvider width={width}>
          <AromaCircle
            face="flowing"
            width={width}
            aromaTree={flowingTree}
            selected={['sample-2-8']}
            onPick={pick}
          />
        </FlowingProvider>
      );
    }

    const { container, rerender } = render(view(581));
    expect(container.querySelectorAll('image')).toHaveLength(0);
    expect(container.querySelectorAll('[data-family-glaze] path')).toHaveLength(16);
    expect(container.querySelectorAll('[data-flowing-washes] path')).toHaveLength(32);
    const headers = container.querySelectorAll('[data-tier=family]');
    const subgroup = container.querySelectorAll('[data-tier=group]');
    expect(headers).toHaveLength(16);
    expect(Array.from(subgroup, (el) => el.getAttribute('aria-label'))).toEqual(
      groups.map((part) => part.group.label(language)),
    );
    const notes = container.querySelectorAll('[data-ring=outer]');
    expect(notes).toHaveLength(128);
    expect(Array.from(notes, (el) => el.getAttribute('aria-label'))).toEqual(
      flowingTree.leaves().map((note) => note.label(language)),
    );
    fireEvent.keyDown(subgroup[4], { key: 'Enter' });
    expect(container.querySelectorAll('[data-tier=detail]')).toHaveLength(4);
    expect(headers[2].getAttribute('aria-pressed')).toBe('true');
    rerender(view(580));
    expect(container.querySelectorAll('[data-tier=family]')).toHaveLength(16);
    expect(container.querySelectorAll('[data-tier=group]')).toHaveLength(32);
    expect(container.querySelectorAll('[data-tier=detail],[data-ring]')).toHaveLength(0);
    expect(subgroup[4].querySelectorAll('circle')).toHaveLength(1);
    expect(subgroup[4].getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(subgroup[4], { key: 'Escape' });
    expect(document.activeElement).toBe(subgroup[4]);
    expect(subgroup[4].getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(headers[2]);
    expect(subgroup[4].getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(headers[2]);
    expect(subgroup[4].getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(headers[0]);
    expect(subgroup[0].getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(subgroup[0], { key: ' ' });
    expect(subgroup[0].getAttribute('aria-pressed')).toBe('false');
    expect(pick).not.toHaveBeenCalled();
  },
);

it('activates a leaf once and keeps intensity independent of inspection', () => {
  const pick = vi.fn();
  const change = vi.fn();
  const { container } = render(
    <FlowingProvider width={760}>
      <AromaCircle
        face="flowing"
        width={760}
        aromaTree={flowingTree}
        onPick={pick}
        intensity={{ change }}
      />
    </FlowingProvider>,
  );
  const first = container.querySelectorAll('[data-ring=outer]')[0];
  const id = first.getAttribute('data-id');
  fireEvent.keyDown(first, { key: '4' });
  expect(change).toHaveBeenLastCalledWith(id, 4);
  fireEvent.keyDown(first, { key: '0' });
  expect(change).toHaveBeenLastCalledWith(id, undefined);
  expect(pick).not.toHaveBeenCalled();
  fireEvent.keyDown(first, { key: ' ' });
  expect(container.querySelectorAll('[data-tier=group][aria-pressed=true]')).toHaveLength(1);
  expect(container.querySelectorAll('[data-tier=note][tabindex="0"]')).toHaveLength(128);
  const detail = container.querySelectorAll('[data-tier=detail]')[0];
  expect(detail.getAttribute('tabindex')).toBe('-1');
  expect(detail.getAttribute('data-strength-id')).toBe(id);
  fireEvent.click(detail);
  expect(pick.mock.calls.map(([node]) => node.id)).toEqual([id, id]);
  fireEvent.keyDown(document, { key: 'Escape' });
  fireEvent.keyDown(detail, { key: 'Escape' });
  expect(document.activeElement).toBe(first);
});

it('keeps review groups inspectable and leaves read-only', () => {
  const { container } = render(
    <FlowingProvider width={760}>
      <AromaCircle face="flowing" width={760} aromaTree={flowingTree} selected={['sample-2-8']} />
    </FlowingProvider>,
  );
  const group = container.querySelectorAll('[data-tier=group]')[8];
  fireEvent.click(group);
  expect(container.querySelectorAll('[data-tier=detail][role=img]')).toHaveLength(4);
  expect(
    container.querySelectorAll('[data-ring][role=button],[data-tier=detail][role=button]'),
  ).toHaveLength(0);
  fireEvent.click(group);
  expect(container.querySelectorAll('[data-tier=detail]')).toHaveLength(0);
});

it.each(['citrus', 'cloudy-mountains', 'flowing'] as const)(
  'locks all %s targets during a pending save',
  (face) => {
    const pick = vi.fn();
    const { container } = render(
      <FlowingProvider width={0}>
        <AromaCircle locked width={390} face={face} aromaTree={flowingTree} onPick={pick} />
      </FlowingProvider>,
    );
    expect(container.querySelector('[data-tier][role=button], [data-tier][tabindex]')).toBeNull();
    fireEvent.click(container.querySelector('[data-tier=group]')!);
    expect(pick).not.toHaveBeenCalled();
    expect(container.querySelector('[data-tier=detail],[data-family-browser]')).toBeNull();
  },
);
