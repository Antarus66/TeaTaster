import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import i18n from '@/shared/i18n';
import { AromaTree, layout } from '@/shared/models/wheel';
import { profileGeometry } from '@/shared/models/profile';
import { historicalWheel } from '@stories/review/historicalWheel';
import { profileFixtures, profileState, profileTree } from '@stories/profile/profileFixtures';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import {
  artwork,
  included,
  premium,
  type TastingStyle,
} from '@/design-system/profile/styles/catalog';
import { initialCamera, projection, stops } from '@/design-system/profile/projection/projection';
import { paint } from '@/design-system/profile/projection/paint';
import { families } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import { shinoTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { edge } from '@/design-system/profile/styles/surfaces';

afterEach(cleanup);
// Only styles that accept the historical mixed-ring tree can share Classic's targets.
// The three-level Citrus publication has its own midpoint and rendering cases.
const styles = [...included, ...premium].filter((style) => style !== 'citrus');

test('the reference wheel retains all paths including homonyms and unequal widths', () => {
  const { outer, spans, taste, character } = layout(profileTree);
  expect([outer.length, taste.length, character.length]).toEqual([120, 10, 12]);
  expect(spans.filter((s) => !s.depth)).toHaveLength(14);
  expect(spans.filter((s) => s.depth)).toHaveLength(12);

  for (const [name, width] of [
    ['Sweets', 54],
    ['Sea', 9],
  ]) {
    const span = spans.find((s) => s.node.name === name)!;
    expect(span.end - span.start).toBe(width);
  }

  const limes = outer.filter((a) => a.name === 'Lime');
  expect(new Set(limes.map((l) => l.id)).size).toBe(2);
  expect(limes.map((l) => [l.parent.parent?.name, l.parent.name])).toEqual([
    ['Fruits', 'Sour'],
    ['Plants', 'Earthy'],
  ]);
});

test.each(['en', 'ua', 'cs'])(
  'rendered IDs, targets, colors, category paths and %s labels match Classic',
  async (language) => {
    await i18n.changeLanguage(language);
    const archived = structuredClone(historicalWheel.root);
    archived.children.reverse();
    const family = archived.children.find((n) => n.id === 'sweets')!;
    family.children = family.children!.slice(1).reverse();
    const nested = archived.children.find((n) => n.id === 'fruits')!;
    nested.children = nested.children!.flatMap((n) => n.children ?? [n]);

    for (const tree of [profileTree, new AromaTree(archived)]) {
      const { outer, taste, character, spans } = layout(tree);
      const plate = families(tree, layout(tree));
      expect(plate.families.flatMap((f) => f.leaves)).toEqual(outer);

      for (const { node, angle, spread } of plate.families) {
        const span = spans.find((s) => s.node === node)!;
        expect(angle - spread / 2).toBeCloseTo(span.start, 11);
        expect(angle + spread / 2).toBeCloseTo(span.end, 11);
      }

      const selected = [outer[0].id, taste[0].id, character[0].id];
      const pick = vi.fn();
      const view = (style: TastingStyle) => (
        <AppearanceContext.Provider value={{ style }}>
          <AromaCircle width={358} aromaTree={tree} selected={selected} onPick={pick} />
        </AppearanceContext.Provider>
      );
      const { container, rerender, unmount } = render(view('classic'));
      const read = () =>
        Array.from(container.querySelectorAll('[data-ring]'), (e) => [
          e.getAttribute('data-id'),
          e.getAttribute('data-ring'),
          e.getAttribute('aria-label'),
          e.getAttribute('aria-pressed'),
        ]).sort();
      const reference = read();
      expect(reference).toHaveLength(tree.leaves().length);

      // Shino has a different hierarchy and replaces the note ring with a list
      // at this width. Check its published tree in the dedicated test below.
      for (const style of styles.filter((s) => s !== 'shino')) {
        rerender(view(style));
        expect(read()).toEqual(reference);

        for (const [ring, nodes] of Object.entries({ outer, taste, character })) {
          const actual = Array.from(container.querySelectorAll('[data-ring=' + ring + ']'), (el) =>
            el.getAttribute('data-id'),
          );
          expect(actual).toEqual(nodes.map((n) => n.id));
        }

        expect(container.querySelector('svg')?.dataset.artwork).toBe(artwork[style]);

        for (const span of spans) {
          expect(
            container
              .querySelector('[data-category="' + span.node.id + '"]')
              ?.getAttribute('aria-label'),
          ).toBe(span.node.label(language));
        }

        if (style !== 'classic') {
          const colors = new Map(tree.leaves().map((l) => [l.id, l.getColor()]));

          for (const el of container.querySelectorAll<SVGGElement>('[data-ring]')) {
            expect(el.dataset.color).toBe(colors.get(el.dataset.id!));
          }
        }

        for (const node of [outer[0], taste[0], character[0]]) {
          if (style === 'folds') {
            const id = node.parent.id;
            const button = container.querySelector('[data-category="' + id + '"][role=button]');

            if (button) fireEvent.click(button);
          }

          const target = container.querySelector('[data-id="' + node.id + '"]')!;
          fireEvent.keyDown(target, { key: 'Enter' });
          expect(pick).toHaveBeenLastCalledWith(node);
        }
      }

      const reached = new Set();

      for (const fold of container.querySelectorAll('[data-category][role=button]')) {
        fireEvent.keyDown(fold, { key: ' ' });
        expect(fold.getAttribute('aria-pressed')).toBe('true');

        for (const entry of container.querySelectorAll('[display=inline] [data-ring]')) {
          reached.add(entry.getAttribute('data-id'));
        }
      }

      expect(reached.size).toBe(reference.length);
      unmount();
    }
  },
  15000,
);

test.each(['en', 'ua', 'cs'])(
  'Shino preserves the detailed %s targets and a compact group index',
  async (language) => {
    await i18n.changeLanguage(language);
    const pick = vi.fn();
    const view = (width: number) => (
      <AppearanceContext.Provider value={{ style: 'shino' }}>
        <AromaCircle width={width} aromaTree={shinoTree} selected={['lemon']} onPick={pick} />
      </AppearanceContext.Provider>
    );
    const { container, rerender } = render(view(835));
    const notes = shinoTree.leaves();
    const entries = Array.from(container.querySelectorAll('[data-ring=outer]'));
    expect(
      entries.map((el) => [
        el.getAttribute('data-id'),
        el.getAttribute('aria-label'),
        el.getAttribute('aria-pressed'),
      ]),
    ).toEqual(notes.map((n) => [n.id, n.label(language), String(n.id === 'lemon')]));
    fireEvent.keyDown(entries[0], { key: 'Enter' });
    expect(pick).toHaveBeenCalledWith(notes[0]);
    rerender(view(358));
    expect(container.querySelectorAll('[data-ring=outer]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-tier=family]')).toHaveLength(16);
    expect(container.querySelectorAll('[data-tier=group]')).toHaveLength(44);
  },
);

test.each(['levels', 'sparse', 'rated', 'inner', 'session', 'empty', 'spring'] as const)(
  'both projections preserve every measured point for %s',
  (key) => {
    const model = profileGeometry(profileFixtures[key]);
    const labels = new Map(model.outer.map((l) => [l.id, { name: l.name, color: l.getColor() }]));
    const bounds = { width: 832, height: 830, left: 0, top: 0 };
    const canvas = document.createElement('canvas');
    const ctx = Object.assign(Object.create(CanvasRenderingContext2DMock.prototype), { canvas });

    for (const time of [stops.profile, (stops.profile + stops.tower) / 2, stops.tower]) {
      const state = { ...profileState, names: false };
      const frame = projection(bounds, bounds, initialCamera, time, state, 425, 6);
      const draw = (style: TastingStyle) =>
        paint(ctx, frame, model, state, labels, [], undefined, { style });
      const baseline = draw('classic');

      for (const style of styles) expect(draw(style)).toEqual(baseline);

      for (const { point } of baseline) {
        expect(edge('lotus', point, 1, 1)).toBe(point);
        expect(edge('brush', point, 1, -1)).toBe(point);
      }
    }
  },
);

class CanvasRenderingContext2DMock {
  beginPath() {}
  closePath() {}
  lineTo() {}
  moveTo() {}
  stroke() {}
  fill() {}
  setLineDash() {}
  arc() {}
  clearRect() {}
  save() {}
  restore() {}
  clip() {}
  createRadialGradient() {
    return { addColorStop() {} };
  }
  createLinearGradient() {
    return { addColorStop() {} };
  }
}
