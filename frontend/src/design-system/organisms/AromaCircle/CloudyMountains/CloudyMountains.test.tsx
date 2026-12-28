import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { flowingLayout } from '@/shared/models/wheel';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

afterEach(cleanup);

it('pins the measured Morning mist angles to the stock tree', () => {
  const { families, rim, well, split } = flowingLayout(flowingTree, false, 'cloudy-mountains');
  const leaves = families.flatMap(({ parts }) => parts.flatMap((part) => part.leaves));
  expect([well, split, rim]).toEqual([126, 257, 426]);
  expect(families[2].angle).toBeCloseTo(0, 9);
  expect(leaves.find(({ node }) => node.id === 'lemon')?.angle).toBeCloseTo(19.280649, 5);
  expect(leaves.find(({ node }) => node.name === 'Orchid')?.angle).toBeCloseTo(5.89355, 5);
});

it.each(['en', 'ua', 'cs'])(
  'inspects, records and resizes without moving the painting in %s',
  async (language) => {
    await i18n.changeLanguage(language);
    const onPick = vi.fn();
    const change = vi.fn();

    function view(width: number, selected: string[] = []) {
      const controls = { selected, onPick, intensity: { change } };
      return (
        <FlowingProvider companion>
          <AromaCircle
            width={width}
            face="cloudy-mountains"
            aromaTree={flowingTree}
            {...controls}
          />
          <FamilyBrowser tree={flowingTree} {...controls} />
        </FlowingProvider>
      );
    }

    const { container, rerender } = render(view(621));
    const images = container.querySelectorAll('image');
    expect(images).toHaveLength(1);
    expect(images[0].getAttribute('width')).toBe('315');
    expect(images[0].parentElement?.getAttribute('pointer-events')).toBe('none');
    expect(images[0].parentElement?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelectorAll('[data-tier=family]')).toHaveLength(16);
    expect(container.querySelectorAll('[data-tier=group]')).toHaveLength(44);
    expect(container.querySelectorAll('[data-ring=outer]')).toHaveLength(136);
    const lemon = container.querySelector('[data-id=lemon]');
    const group = container.querySelector('[data-id=group-3-0]');

    if (!lemon || !group) throw Error('Missing Citrus / Lemon');

    const path = lemon.querySelector('path')?.getAttribute('d');
    fireEvent.keyDown(group, { key: 'Enter' });
    expect(group.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('image')).toBe(images[0]);
    expect(lemon.querySelector('path')?.getAttribute('d')).toBe(path);
    fireEvent.keyDown(lemon, { key: '3' });
    expect(change).toHaveBeenCalledWith('lemon', 3);
    expect(onPick).not.toHaveBeenCalled();
    fireEvent.keyDown(lemon, { key: ' ' });
    expect(onPick).toHaveBeenCalledTimes(1);
    rerender(view(620, ['lemon']));
    expect(container.querySelectorAll('[data-ring=outer]')).toHaveLength(0);
    expect(group.querySelectorAll('circle')).toHaveLength(1);
    expect(group.getAttribute('aria-pressed')).toBe('true');
    expect(images[0].getAttribute('width')).toBe('415');
    const listed = container.querySelector('[data-strength-id=lemon]');

    if (!listed) throw Error('Missing browser choice');

    fireEvent.click(listed);
    expect(onPick).toHaveBeenCalledTimes(2);
    rerender(view(620));
    expect(group.querySelectorAll('circle')).toHaveLength(0);
    expect(group.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(group, { key: 'Escape' });
    expect(document.activeElement).toBe(group);
    expect(group.getAttribute('aria-pressed')).toBe('false');

    if (language === 'en') {
      const dried = container.querySelector('[aria-label="Dried fruit"]');
      expect(dried?.querySelectorAll('textPath')).toHaveLength(2);
      expect(dried?.textContent).toBe('DRIED FRUIT');
    }
  },
);

it('keeps read-only inspection available even when the landscape cannot load', () => {
  const { container } = render(
    <FlowingProvider>
      <AromaCircle
        width={680}
        face="cloudy-mountains"
        aromaTree={flowingTree}
        selected={['lemon']}
      />
    </FlowingProvider>,
  );
  fireEvent.error(container.querySelectorAll('image')[0]);
  const family = container.querySelectorAll('[data-tier=family]')[3];
  fireEvent.click(family);
  expect(family.getAttribute('aria-pressed')).toBe('true');
  expect(container.querySelectorAll('image,[data-ring][role=button]')).toHaveLength(0);
  expect(container.querySelectorAll('[data-ring][role=img]')).toHaveLength(136);
});

it.each(['en', 'ua', 'cs'])(
  'preserves the glazed IDs, colors, labels and hit targets in %s',
  async (language) => {
    await i18n.changeLanguage(language);
    const onPick = vi.fn();
    const view = (face: 'flowing' | 'cloudy-mountains') => (
      <FlowingProvider>
        <AromaCircle
          face={face}
          width={760}
          aromaTree={flowingTree}
          selected={['lemon']}
          onPick={onPick}
        />
      </FlowingProvider>
    );
    const { container, rerender } = render(view('flowing'));
    const read = () =>
      Array.from(container.querySelectorAll('[data-tier]'), (node) =>
        ['data-tier', 'data-id', 'data-color', 'aria-label', 'aria-pressed', 'role'].map((key) =>
          node.getAttribute(key),
        ),
      );
    const expected = read();
    expect(expected).toHaveLength(196);
    rerender(view('cloudy-mountains'));
    expect(read()).toEqual(expected);
  },
);
