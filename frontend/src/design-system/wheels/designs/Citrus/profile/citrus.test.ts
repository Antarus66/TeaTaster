import { aromaTrace } from '@/design-system/wheels/rendering/trace';
import { expect, test } from 'vitest';
import { profileGeometry, turn } from '@/shared/models/profile';
import { citrusLayout } from '@/shared/models/wheel';
import type { ProfileGroup, Selection } from '@/shared/types/profile';
import type { Intensity } from '@/shared/types/tasting';
import { flowingTree as tree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { citrusPigment } from '@/design-system/wheels/designs/Citrus/profile';
import { citrusCamera, projection, stops } from '@/design-system/profile/projection/projection';
import { paint } from '@/design-system/profile/projection/paint';
import { profileState } from '@stories/profile/profileFixtures';

const mandarin = 'sample-3-4';
function reading(number?: number, level?: Intensity, id = mandarin): ProfileGroup {
  return { number, picks: [id], intensities: { [id]: level }, fields: [] };
}

function geometry(...groups: ProfileGroup[]) {
  return profileGeometry({ tree, groups, tracking: groups[0]?.number !== undefined }, 'citrus');
}

test('Citrus uses every wide sector midpoint and five linear strength radii', () => {
  const full = citrusLayout(tree, false).families.flatMap(({ parts }) =>
    parts.flatMap(({ leaves }) => leaves),
  );
  const picks = full.map(({ node }) => node.id);
  const model = geometry({ number: 1, picks, fields: [] });
  const points = model.planes[0].points;
  expect(points).toHaveLength(128);

  for (const [i, point] of points.entries()) {
    expect(point.id).toBe(full[i].node.id);
    expect(point.angle).toBeCloseTo((((full[i].angle + 360) % 360) * turn) / 360, 10);
  }

  const levels = geometry(
    reading(1, 1),
    reading(2, 2),
    reading(3, 3),
    reading(4, 4),
    reading(5, 5),
  );
  expect(levels.planes.map((plane) => plane.points[0].radius)).toEqual([
    41.6, 83.2, 124.8, 166.4, 208,
  ]);
});

test('missing and empty infusions keep their heights and never receive a wash', () => {
  const sparse = geometry(reading(1, 5), reading(3, 3), reading(20, 1));
  expect(sparse.planes.map((plane) => plane.height)).toEqual([0, 2 * (425 / 19), 425]);
  expect(sparse.washes).toEqual([]);
  const gap = geometry(reading(1), { number: 2, picks: [], fields: [] }, reading(3));
  expect(gap.planes[1].outline).toEqual([]);
  expect(gap.washes).toEqual([]);
  const session = geometry(reading());
  expect(session.planes[0].points[0].number).toBeUndefined();
  expect(session.washes).toEqual([]);
});

class Paper {
  beginPath() {}
  closePath() {}
  lineTo() {}
  moveTo() {}
  stroke() {}
  fill() {}
  arc() {}
  rect() {}
  clearRect() {}
  save() {}
  restore() {}
  clip() {}
  bezierCurveTo() {}
}

function inspect(
  model: ReturnType<typeof geometry>,
  time: number,
  selection: Selection = { kind: 'all' },
  mesh = false,
) {
  const labels = new Map(
    model.outer.map((leaf) => [leaf.id, { name: leaf.name, color: citrusPigment(leaf) }]),
  );
  const state = { ...profileState, selection, mesh, names: false };
  const bounds = { width: 832, height: 830, left: 0, top: 0 };
  const frame = projection(
    bounds,
    undefined,
    citrusCamera,
    time,
    state,
    model.planes.at(-1)?.height ?? 0,
    model.planes.length,
  );
  const strokes: number[][][] = [];
  const stems: number[][] = [];
  let lineCount = 0;
  let end: number[] = [];
  const fills: number[][][] = [];
  const leafColors: Set<string>[] = [];
  let curves: number[][] = [];
  const ctx = Object.assign(Object.create(Paper.prototype), {
    createLinearGradient() {
      const colors = new Set<string>();
      leafColors.push(colors);
      return {
        addColorStop(_offset: number, color: string) {
          colors.add(color.slice(0, 7));
        },
      };
    },
    beginPath() {
      curves = [];
    },
    lineTo(...coords: number[]) {
      end = coords;
      lineCount++;
    },
    bezierCurveTo(...coords: number[]) {
      curves.push(coords);
    },
    fill() {
      if (curves.length) fills.push(curves);
    },
    stroke(this: CanvasRenderingContext2D) {
      if (curves.length) strokes.push(curves);

      if (this.lineWidth === Math.max(0.66, frame.scale) * 1.28 * 0.65) stems.push(end);
    },
  });
  const links = aromaTrace({
    model,
    labels,
    style: 'citrus',
    selection,
    tracking: true,
    view: time === stops.tower ? 'tower' : 'profile',
  });
  const marks = paint(ctx, frame, model, state, labels, [], undefined, { style: 'citrus', links });
  return { marks, frame, stems, strokes, fills, lineCount, leafColors };
}

test('Citrus leaves match their aroma points in both views and throughout the transition', () => {
  const model = geometry({ number: 1, picks: [mandarin, 'jasmine'], fields: [] }, reading(2, 2));

  for (const time of [stops.profile, (stops.profile + stops.tower) / 2, stops.tower]) {
    const { leafColors, marks } = inspect(model, time);
    expect(leafColors).toEqual(marks.map(({ color }) => new Set([color])));
  }
});

test('the flat print is one unlined two-sided segment per observation', () => {
  const model = geometry({ number: 1, picks: [mandarin, 'jasmine'], fields: [] }, reading(2, 2));
  const { fills, strokes, marks, lineCount } = inspect(model, stops.profile);
  expect(fills).toHaveLength(3);
  expect(strokes).toEqual([]);
  expect(lineCount).toBe(0);

  for (const [index, segment] of fills.entries()) {
    expect(segment).toHaveLength(2);
    expect(segment[0].slice(-2)).toEqual([marks[index].x, marks[index].y]);
  }
});

test('one continuous mesh passes through every tip when all the aromas change', () => {
  const model = geometry(
    { number: 1, picks: [mandarin, 'sandal', 'jasmine'], fields: [] },
    { number: 2, picks: ['almond', 'bergamot'], fields: [] },
    reading(4, 3),
  );
  expect(model.washes).toHaveLength(1);
  const mesh = model.washes[0];
  expect([mesh.lower, mesh.upper]).toEqual([1, 2]);
  const { marks, strokes, lineCount } = inspect(model, stops.tower, { kind: 'all' }, true);
  const hidden = inspect(model, stops.tower);
  expect(hidden.strokes.filter((part) => part.length > 2)).toHaveLength(0);
  expect(hidden.marks).toEqual(marks);
  expect(marks).toHaveLength(6);
  expect(strokes.filter((part) => part.length > 2)).toHaveLength(1);
  expect(lineCount).toBeGreaterThan(model.planes[0].outline.length);

  for (const [index, layer] of model.planes.slice(0, 2).entries()) {
    for (const point of layer.points) {
      expect(layer.outline).toContain(point);
      const distance = mesh.threads?.map((ends) =>
        Math.hypot(ends[index].x - point.x, ends[index].z - point.z),
      );
      expect(Math.min(...(distance ?? []))).toBeCloseTo(0, 7);
    }
  }

  expect(inspect(model, stops.tower, { kind: 'aroma', id: mandarin }).lineCount).toBe(0);
});

test('isolated mesh threads meet matching segment edges and stop at gaps and changes of aroma', () => {
  const model = geometry(
    reading(1, 5),
    reading(2, 2),
    reading(3, 4, 'jasmine'),
    reading(5, 2, 'jasmine'),
  );
  const selection = { kind: 'aroma', id: mandarin } as const;
  const { strokes, marks, fills, stems } = inspect(model, stops.tower, selection, true);
  const hidden = inspect(model, stops.tower, selection);
  expect(hidden.stems).toEqual(stems);
  expect(hidden.fills.filter((path) => path.length === 4)).toHaveLength(0);
  const surfaces = fills.filter((path) => path.length === 4);
  expect(surfaces).toHaveLength(2);
  const [lower, upper] = marks;
  expect(surfaces[0][0].slice(-2)).toEqual([lower.x, lower.y]);
  expect(surfaces[0][1].slice(-2)).toEqual([upper.x, upper.y]);
  const threads = strokes.find((part) => part.length === 6);
  expect(threads?.[3].slice(-2)).toEqual([upper.x, upper.y]);
  expect(
    inspect(model, stops.tower, { kind: 'aroma', id: 'jasmine' }, true).strokes.every(
      (path) => path.length === 2,
    ),
  ).toBe(true);
});

test('both views project all recorded observations and preserve unset values at coincident positions', () => {
  const model = geometry(reading(1, 4), reading(2));
  const flat = inspect(model, stops.profile);
  const tower = inspect(model, stops.tower);
  expect(flat.marks.map((m) => m.point.recorded)).toEqual([4, undefined]);
  expect(flat.marks[0].x).toEqual(flat.marks[1].x);
  expect(flat.marks[0].y).toEqual(flat.marks[1].y);
  expect(tower.marks[0].y).not.toEqual(tower.marks[1].y);
  expect(flat.marks[0].color).toBe('#ddb16d');
  expect(inspect(geometry(), stops.tower).marks).toEqual([]);
});

test('tracing Mandarin connects 2 to 3 to 4, skipping both missing observations and missing layers', () => {
  const model = geometry(
    reading(2, 5),
    reading(3, 4),
    reading(4, 2),
    reading(5, 2, 'jasmine'),
    reading(6, 1),
    reading(8, 3),
  );
  expect(model.washes.map((mesh) => mesh.upper)).toEqual([3, 4, 5, 6]);
  const { marks, frame, stems } = inspect(model, stops.tower, { kind: 'aroma', id: mandarin });
  expect(stems).toHaveLength(2);
  expect(marks.slice(0, 3).map((mark) => mark.point.radius)).toEqual([208, 166.4, 83.2]);

  for (const [index, stem] of stems.entries()) {
    const tip = frame.project(marks[index + 1].point);
    expect(stem.slice(-2)).toEqual([tip.x, tip.y]);
  }

  expect(inspect(model, stops.profile, { kind: 'group', number: 3 }).marks).toHaveLength(1);
  expect(inspect(model, stops.tower, { kind: 'group', number: 3 }).marks).toHaveLength(6);
});
