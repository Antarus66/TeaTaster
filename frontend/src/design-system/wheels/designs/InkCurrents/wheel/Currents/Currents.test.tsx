import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { AromaTree, layout } from '@/shared/models/wheel';
import {
  flowingTree,
  profileTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { lane } from '@/design-system/wheels/designs/InkCurrents/wheel/Currents/geometry';

afterEach(cleanup);

function wheel(width: number, tree = flowingTree, pick = vi.fn()) {
  return (
    <AppearanceContext.Provider value={{ style: 'brush' }}>
      <AromaCircle width={width} aromaTree={tree} onPick={pick} />
    </AppearanceContext.Provider>
  );
}

// Equivalent angles can differ in the last decimal after scaling the family span.
function coordinates(path: string | null | undefined) {
  return path?.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/g)?.map((n) => Number(n).toFixed(6));
}

test('published groups align with their aromas and leave all 128 hit paths unchanged', async () => {
  await i18n.changeLanguage('en');
  const pick = vi.fn();
  const { container } = render(wheel(840, flowingTree, pick));
  const groups = layout(flowingTree).spans.filter((span) => span.depth === 1);
  const bands = container.querySelectorAll('[data-ink-bands] [data-category]');
  expect(bands).toHaveLength(32);
  expect(container.querySelectorAll('[data-ink-bands] polyline')).toHaveLength(16);
  bands.forEach((band, i) => {
    const { node, start, end } = groups[i];
    expect(band.getAttribute('role')).toBe('img');
    expect(band.getAttribute('tabindex')).toBeNull();
    expect(band.getAttribute('data-category')).toBe(node.id);
    expect(band.textContent).toBe(node.label('en'));
    expect(band.querySelector('path:nth-child(2)')?.getAttribute('fill')).toBe(node.getColor());
    expect(band.getAttribute('data-first-aroma')).toBe(node.leaves()[0].id);
    const centre = (start + end) / 2 + (i % 2 === 0 ? 1 : -1) * 0.02 * (end - start);
    expect(coordinates(band.querySelector('path')?.getAttribute('d'))).toEqual(
      coordinates(lane(centre, (end - start) * 0.96 * 0.478, 117, 233)),
    );
    fireEvent.click(band);
  });
  expect(pick).not.toHaveBeenCalled();
  const targets = container.querySelectorAll('[data-ring=outer]');
  const step = (360 / 128) * 0.96;
  expect(targets).toHaveLength(128);
  const notes = flowingTree.leaves();
  targets.forEach((el, i) => {
    expect(el.getAttribute('data-id')).toBe(notes[i].id);
    expect(coordinates(el.querySelector('path')?.getAttribute('d'))).toEqual(
      coordinates(lane(((i % 8) + 0.5) * step - 4 * step, step * 0.475, 234, 417)),
    );
  });
});

test('pinned names, order and pigments follow the tree even after renaming', () => {
  const tree = new AromaTree({
    color: '',
    children: [...(flowingTree.raw.children ?? [])].reverse(),
  });
  const first = tree.leaves()[0].parent;
  first.raw = { ...first.raw, en: 'Earlier name', color: '#aaccee' };
  const { container } = render(wheel(840, tree));
  const band = container.querySelector('[data-ink-bands] [data-category]');
  expect(band?.textContent).toBe('Earlier name');
  expect(band?.querySelector('path:nth-child(2)')?.getAttribute('fill')).toBe('#aaccee');
});

test('TeaRoom retains the outer, taste and character choices on small screens', () => {
  const { container } = render(wheel(358, profileTree));
  expect(container.querySelector('[data-ink-bands]')).toBeNull();
  expect(container.querySelectorAll('[data-ring]')).toHaveLength(142);
});
