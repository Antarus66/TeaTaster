import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { citrusLayout } from '@/shared/models/wheel';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { flowingTree as tree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

afterEach(cleanup);

it('anchors Floral at noon and splits the remaining angle by subgroup weight', () => {
  const { families } = citrusLayout(tree, false);
  const rows = families.flatMap(({ parts }) => parts);
  const weights = rows.map(({ leaves }) => Math.max(leaves.length, 2.45));
  const unit = (360 - 16 * 1.6) / weights.reduce((sum, n) => sum + n, 0);
  expect(families[2].angle).toBeCloseTo(0);
  expect(rows).toHaveLength(44);
  expect(rows.flatMap(({ leaves }) => leaves.map(({ node }) => node.id))).toEqual(
    tree.leaves().map(({ id }) => id),
  );

  for (const [i, row] of rows.entries()) {
    expect(row.span).toBeCloseTo(unit * weights[i]);
    const pitch = row.span / row.leaves.length;

    for (const [j, leaf] of row.leaves.entries()) {
      expect(leaf.angle).toBeCloseTo(row.angle - row.span / 2 + pitch * (j + 0.5));
    }
  }

  const compact = citrusLayout(tree, true);

  for (const { parts } of compact.families) {
    for (const part of parts) {
      expect(part.span).toBeCloseTo((360 - 16 * 2) / 44);
    }
  }
});

it.each(['en', 'ua', 'cs'])(
  'preserves %s choices and focus through inspection and a compact redraw',
  async (language) => {
    await i18n.changeLanguage(language);
    const pick = vi.fn();
    const change = vi.fn();
    const controls = { selected: ['lemon'], onPick: pick, intensity: { change } };
    const example = (width: number) => (
      <AppearanceContext.Provider value={{ style: 'citrus' }}>
        <FlowingProvider width={width}>
          <AromaCircle width={width} aromaTree={tree} {...controls} />
          <FamilyBrowser tree={tree} {...controls} />
        </FlowingProvider>
      </AppearanceContext.Provider>
    );
    const { container, rerender } = render(example(621));
    const family = container.querySelector('[data-id="family-3"]')!;
    const lemon = container.querySelector('[data-id="lemon"]')!;
    const read = () =>
      Array.from(container.querySelectorAll('[data-tier=note]'), (n) => [
        n.getAttribute('data-id'),
        n.getAttribute('transform'),
      ]);
    const before = read();
    expect(before).toHaveLength(136);
    expect(container.querySelectorAll('[data-tier=family]')).toHaveLength(16);
    expect(container.querySelectorAll('[data-tier=group]')).toHaveLength(44);
    expect(lemon.querySelector('circle')).toBeTruthy();
    expect(lemon.querySelector('text')?.getAttribute('font-weight')).toBe('700');
    expect(lemon.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(family, { key: 'Enter' });
    expect(pick).not.toHaveBeenCalled();
    expect(family.getAttribute('aria-pressed')).toBeNull();
    expect(container.querySelector('[data-tier=group][tabindex]')).toBeNull();
    expect(container.querySelector('[data-tier=family][role=button]')).toBeNull();
    expect(read()).toEqual(before);
    fireEvent.keyDown(lemon, { key: '5' });
    expect(change).toHaveBeenCalledExactlyOnceWith('lemon', 5);
    fireEvent.click(lemon);
    expect(pick).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: 'lemon' }));
    expect(
      container.querySelector('[data-family-browser], [data-tier=group][aria-pressed=true]'),
    ).toBeNull();
    rerender(example(620));
    fireEvent.keyDown(container.querySelector('[data-id="group-3-0"]')!, { key: 'Enter' });
    expect(read()).toHaveLength(0);
    expect(container.querySelectorAll('[data-tier=group]')).toHaveLength(44);
    const button = container.querySelector('[data-strength-id=lemon]')!;
    expect(button.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(document.activeElement).toBe(container.querySelector('[data-id="group-3-0"]'));
    fireEvent.click(container.querySelector('[data-id="family-3"]')!);
    rerender(example(621));
    expect(container.querySelector('[data-family-browser]')).toBeNull();
    expect(read()).toEqual(before);
  },
);

it('keeps projected artwork inert and aligned to the five recorded levels', () => {
  const { container } = render(
    <AppearanceContext.Provider value={{ style: 'citrus' }}>
      <AromaCircle width={1060} projection aromaTree={tree} selected={['lemon']} />
    </AppearanceContext.Provider>,
  );
  expect(container.querySelector('svg')?.getAttribute('viewBox')).toBe('-484 -484 968 968');
  expect(container.querySelector('[role=button]')).toBeNull();
  expect(container.querySelectorAll('[data-rim-label]')).toHaveLength(136);
  expect(container.querySelectorAll('[data-rim-label=true]')).toHaveLength(1);
  const guides = container.querySelectorAll('[data-strength-ring]');
  expect(guides).toHaveLength(5);
  guides.forEach((g, i) =>
    expect((Number(g.getAttribute('r')) * 337) / 484).toBeCloseTo(((i + 1) * 208) / 5),
  );
});
