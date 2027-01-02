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
import { families } from '@/design-system/wheels/rendering/Illustrated/families';
import { gold, water } from '@/design-system/wheels/designs/RipplePools/profile/pigments';
import { shinoTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { petals } from '@/design-system/wheels/designs/Shino/profile/petals';
import { glazedCup } from '@stories/profile/glazedCup';
import { stemPath } from '@/design-system/wheels/designs/LotusFolio/profile/paper';
import { visibleStem } from '@/design-system/wheels/designs/LotusFolio/profile/occlusion';
import { edge } from '@/design-system/profile/styles/surfaces';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const styles = [...included, ...premium];
// Shino, Citrus and Cloudy Mountains use their own published trees and have dedicated parity checks.
const legacyStyles = styles.filter(
  (style) => style !== 'citrus' && style !== 'cloudy-mountains' && style !== 'shino',
);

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

      for (const style of legacyStyles) {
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
    expect(container.querySelectorAll('[data-tier=group]')).toHaveLength(32);
  },
);

test.each(['levels', 'sparse', 'rated', 'inner', 'session', 'empty', 'spring'] as const)(
  'both projections preserve every measured point for %s',
  (key) => {
    const model = profileGeometry(profileFixtures[key]);
    const labels = new Map(model.outer.map((l) => [l.id, { name: l.name, color: l.getColor() }]));
    const bounds = { width: 832, height: 830, left: 0, top: 0 };
    vi.stubGlobal(
      'Path2D',
      class {
        lineTo() {}
        closePath() {}
      },
    );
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
  fillRect() {}
  rect() {}
  bezierCurveTo() {}
  transform() {}
  translate() {}
  scale() {}
  rotate() {}
  save() {}
  restore() {}
  clip() {}
  createLinearGradient() {
    return { addColorStop() {} };
  }
  createRadialGradient() {
    return { addColorStop() {} };
  }
}

test.each(['profile', 'tower'] as const)('Ripple pools outlines the stone itself in %s', (view) => {
  const model = profileGeometry(profileFixtures.measured);
  const labels = new Map(model.outer.map((l) => [l.id, { name: l.name, color: l.getColor() }]));
  const state = {
    ...profileState,
    view,
    names: false,
    selection: { kind: 'group', number: 3 } as const,
  };
  const bounds = { width: 832, height: 830, left: 0, top: 0 };
  const frame = projection(bounds, bounds, initialCamera, stops[view], state, 425, 6);
  const point = model.planes[2].points[0];
  vi.stubGlobal(
    'Path2D',
    class {
      lineTo() {}
      closePath() {}
    },
  );

  const arcs = vi.fn();
  const stopsSeen = vi.fn();
  const surfaces: Path2D[] = [];
  const outlines: Path2D[] = [];
  const ctx = Object.assign(Object.create(CanvasRenderingContext2DMock.prototype), {
    arc: arcs,
    createLinearGradient: () => ({ addColorStop: stopsSeen }),
    clip(path: Path2D) {
      if (path) surfaces.push(path);
    },
    stroke(this: CanvasRenderingContext2D, path?: Path2D) {
      if (this.strokeStyle === gold && path) outlines.push(path);
    },
  });
  const marks = paint(ctx, frame, model, state, labels, [], undefined, { style: 'ripple' });
  const waves = arcs.mock.calls.length;
  expect(outlines).toHaveLength(0);
  expect(surfaces).toHaveLength(marks.length);
  expect(stopsSeen).toHaveBeenCalledWith(0, water[0]);
  expect(stopsSeen).toHaveBeenCalledWith(1, water[2]);

  if (view === 'tower') expect(waves).toBe(0);

  arcs.mockClear();
  surfaces.length = 0;
  expect(paint(ctx, frame, model, state, labels, [], point, { style: 'ripple' })).toEqual(marks);
  expect(arcs).toHaveBeenCalledTimes(waves);
  expect(outlines).toHaveLength(1);
  expect(surfaces).toContain(outlines[0]);
});

test('Shino session texture stays in place on the plan when a saved view raises the tower', () => {
  const bounds = { width: 832, height: 830, left: 0, top: 0 };
  const frame = projection(bounds, bounds, initialCamera, stops.profile, profileState, 55, 0);
  const surface = petals(true, true);
  function texture(placement: 'wheel' | 'raised') {
    const model = profileGeometry(profileFixtures.session, undefined, placement);
    const labels = new Map(model.outer.map((l) => [l.id, { name: l.name, color: l.getColor() }]));
    const arc = vi.fn();
    const ctx = Object.assign(Object.create(CanvasRenderingContext2DMock.prototype), { arc });
    surface(ctx, frame, model.planes[0], labels, 1);
    expect(arc).toHaveBeenCalled();
    return arc.mock.calls;
  }
  expect(texture('raised')).toEqual(texture('wheel'));
});

test('one curved Lotus stem meets populated bases and skips empty levels', () => {
  const { planes } = profileGeometry(glazedCup);
  const path = stemPath(planes);
  expect(path).toHaveLength(101);

  for (const [index, plane] of planes.entries()) {
    expect(path[index * 20].x).toBeCloseTo(0);
    expect(path[index * 20].y).toBe(plane.height - 33);
  }

  const gap = stemPath([planes[0], { ...planes[1], points: [] }, planes[2]]);
  expect(gap).toHaveLength(21);
  expect(gap[10].x).toBeCloseTo(5);
  expect(gap[20].y).toBe(planes[2].height - 33);
  expect(stemPath([])).toEqual([]);
  expect(stemPath([planes[0]])).toEqual([]);
  expect(stemPath(profileGeometry(profileFixtures.session).planes)).toEqual([]);
});

test('Lotus stem is hidden only where a petal is closer to the camera', () => {
  const bounds = { width: 832, height: 830, left: 0, top: 0 };
  const state = { ...profileState, view: 'tower' as const };
  const frame = (azimuth: number) =>
    projection(bounds, bounds, { ...initialCamera, azimuth }, stops.tower, state, 200, 2);
  const stem = [
    { x: 0, y: -100, z: 0 },
    { x: 0, y: 100, z: 0 },
  ];
  const petal = [
    [
      { x: -30, y: -30, z: 20 },
      { x: -30, y: 30, z: 20 },
    ],
    [
      { x: 30, y: -30, z: 20 },
      { x: 30, y: 30, z: 20 },
    ],
  ];
  const front = visibleStem(frame(0), stem, [petal]);
  const back = visibleStem(frame(Math.PI), stem, [petal]);

  expect(front).toHaveLength(2);
  expect(front[0][0]).toEqual(stem[0]);
  expect(front[1].at(-1)).toEqual(stem[1]);
  expect(back).toHaveLength(1);
  expect(back[0][0]).toEqual(stem[0]);
  expect(back[0].at(-1)).toEqual(stem[1]);
});

test.each(['profile', 'tower'] as const)(
  'Lotus keeps matte colors and measured tips in %s',
  (view) => {
    const model = profileGeometry(glazedCup);
    const labels = new Map(model.outer.map((l) => [l.id, { name: l.name, color: l.getColor() }]));
    const original = structuredClone(model.planes);
    const state = { ...profileState, view, names: false };
    const bounds = { width: 832, height: 830, left: 0, top: 0 };
    const camera = { ...initialCamera, zoom: 1.3, azimuth: 0.6 };
    const frame = projection(bounds, bounds, camera, stops[view], state, 425, 6);
    const colors: string[] = [];
    const widths: number[] = [];
    const save = vi.fn();
    const restore = vi.fn();
    const ctx = Object.assign(Object.create(CanvasRenderingContext2DMock.prototype), {
      save,
      restore,
      createLinearGradient: vi.fn(),
      fill(this: CanvasRenderingContext2D) {
        if (this.globalAlpha === 0.72) colors.push(String(this.fillStyle));
      },
      stroke(this: CanvasRenderingContext2D) {
        if (this.globalAlpha === 0.62) {
          expect(colors).toHaveLength(model.planes.flatMap((plane) => plane.points).length);
          widths.push(this.lineWidth);
        }
      },
    });
    const marks = paint(ctx, frame, model, state, labels, [], undefined, { style: 'lotus' });
    expect(ctx.createLinearGradient).not.toHaveBeenCalled();
    expect(restore.mock.calls.length).toBe(save.mock.calls.length);

    if (view === 'tower') {
      expect(widths.length).toBeGreaterThan(0);
      expect(widths.every((width) => width === 2.6 * frame.scale)).toBe(true);
    } else {
      expect(widths).toEqual([]);
    }

    expect(model.planes).toEqual(original);
    const points = model.planes.flatMap((plane) => plane.points);
    expect(marks.map((mark) => mark.point)).toEqual(points);

    if (view === 'tower') {
      const depth = (p: { x: number; z: number }) =>
        p.z * frame.basis.cosine - p.x * frame.basis.sine;
      const ordered = model.planes.flatMap((plane) =>
        [...plane.points].sort((a, b) => depth(a) - depth(b)),
      );
      expect(colors).toEqual(ordered.map((point) => labels.get(point.id)!.color));
    }
  },
);
