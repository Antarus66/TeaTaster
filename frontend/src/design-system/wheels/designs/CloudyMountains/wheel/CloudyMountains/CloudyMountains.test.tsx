import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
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
  expect(leaves.find(({ node }) => node.id === 'lemon')?.angle).toBeCloseTo(18.58125, 5);
  expect(leaves.find(({ node }) => node.name === 'Orchid')?.angle).toBeCloseTo(-1.30625, 5);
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
        <AppearanceContext.Provider value={{ style: 'cloudy-mountains' }}>
          <FlowingProvider width={width}>
            <AromaCircle
              width={width}
              face="cloudy-mountains"
              aromaTree={flowingTree}
              {...controls}
            />
            <FamilyBrowser tree={flowingTree} {...controls} />
          </FlowingProvider>
        </AppearanceContext.Provider>
      );
    }

    const { container, rerender } = render(view(621));
    const images = container.querySelectorAll('image');
    expect(images).toHaveLength(1);
    expect(images[0].getAttribute('width')).toBe('315');
    expect(images[0].parentElement?.getAttribute('pointer-events')).toBe('none');
    expect(images[0].parentElement?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelectorAll('[data-tier=family]')).toHaveLength(16);
    expect(container.querySelectorAll('[data-tier=group]')).toHaveLength(32);
    expect(container.querySelectorAll('[data-ring=outer]')).toHaveLength(128);
    const lemon = container.querySelector('[data-id=lemon]');
    const group = container.querySelector('[data-id=group-3-0]');

    if (!lemon || !group) throw Error('Missing Citrus / Lemon');

    const path = lemon.querySelector('path')?.getAttribute('d');
    fireEvent.keyDown(group, { key: 'Enter' });
    expect(group.getAttribute('role')).toBe('img');
    expect(group.hasAttribute('tabindex')).toBe(false);
    expect(container.querySelector('[data-family-browser]')).toBeNull();
    expect(container.querySelector('image')).toBe(images[0]);
    expect(lemon.querySelector('path')?.getAttribute('d')).toBe(path);
    fireEvent.keyDown(lemon, { key: '3' });
    expect(change).toHaveBeenCalledWith('lemon', 3);
    expect(onPick).not.toHaveBeenCalled();
    fireEvent.keyDown(lemon, { key: ' ' });
    expect(onPick).toHaveBeenCalledTimes(1);
    rerender(view(620, ['lemon']));
    expect(container.querySelectorAll('[data-ring=outer]')).toHaveLength(0);
    const compactGroup = container.querySelector('[data-id=group-3-0]')!;
    expect(compactGroup.querySelectorAll('circle')).toHaveLength(1);
    expect(compactGroup.getAttribute('aria-pressed')).toBe('false');
    fireEvent.keyDown(compactGroup, { key: 'Enter' });
    expect(compactGroup.getAttribute('aria-pressed')).toBe('true');
    expect(images[0].getAttribute('width')).toBe('415');
    const listed = container.querySelector('[data-strength-id=lemon]');

    if (!listed) throw Error('Missing browser choice');

    fireEvent.click(listed);
    expect(onPick).toHaveBeenCalledTimes(2);
    rerender(view(620));
    expect(compactGroup.querySelectorAll('circle')).toHaveLength(0);
    expect(compactGroup.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.keyDown(compactGroup, { key: 'Escape' });
    expect(document.activeElement).toBe(compactGroup);
    expect(compactGroup.getAttribute('aria-pressed')).toBe('false');

    if (language === 'en') {
      const dried = container.querySelector('[data-id="family-5"]');
      expect(dried?.querySelectorAll('textPath')).toHaveLength(2);
      expect(dried?.textContent).toBe('DRIED FRUIT & PRESERVES');
    }
  },
);

it('keeps read-only aromas available even when the landscape cannot load', () => {
  const { container } = render(
    <FlowingProvider width={680}>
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
  expect(family.getAttribute('role')).toBe('img');
  expect(container.querySelectorAll('image,[data-ring][role=button]')).toHaveLength(0);
  expect(container.querySelectorAll('[data-ring][role=img]')).toHaveLength(128);
});

it.each(['en', 'ua', 'cs'])(
  'preserves the glazed IDs, colors, labels and hit targets in %s',
  async (language) => {
    await i18n.changeLanguage(language);
    const onPick = vi.fn();
    const view = (face: 'flowing' | 'cloudy-mountains') => (
      <FlowingProvider width={760}>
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
        ['data-tier', 'data-id', 'data-color', 'aria-label', 'data-selected'].map((key) =>
          node.getAttribute(key),
        ),
      );
    const expected = read();
    expect(expected).toHaveLength(176);
    rerender(view('cloudy-mountains'));
    expect(read()).toEqual(expected);
    expect(container.querySelectorAll('[data-tier=note][role=button][tabindex="0"]')).toHaveLength(
      128,
    );
    expect(
      container.querySelectorAll('[data-tier=group][role=img], [data-tier=family][role=img]'),
    ).toHaveLength(48);
  },
);
