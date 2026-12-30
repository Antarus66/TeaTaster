import { expect, test } from 'vitest';
import { sceneGeometry } from '@/design-system/wheels/rendering/scene';
import { openCupSamples, shinoData } from '@stories/profile/shino';
import { ridgedBody } from '@/design-system/wheels/designs/Shino/profile/kiln/ridges';
import { contour, wall } from '@/design-system/wheels/designs/Shino/profile/kiln/body/contours';
import { cup } from '@/design-system/wheels/designs/Shino/profile/kiln/body/cup';
import { profileGeometry, turn } from '@/shared/models/profile';
import type { ProfileData } from '@/shared/types/profile';

function check(data: ProfileData, count: number) {
  const model = sceneGeometry({ style: 'shino', data, placement: 'wheel' });
  const body = ridgedBody(model)!;
  const { position, toTaste, toRidge, normal } = body.attributes;
  const anchors = [];
  const heights = new Set<number>();

  for (let i = 0; i < position.count; i++) {
    if (toRidge.getX(i) === 0) heights.add(position.getY(i));

    if (toTaste.getW(i) < 0.0001) {
      anchors.push([position.getX(i), position.getY(i), position.getZ(i)]);
    }
  }

  expect(anchors).toHaveLength(count);
  expect(heights.size).toBe(model.planes.filter((p) => p.points.length).length);

  for (const p of model.planes.flatMap((g) => g.points)) {
    expect(anchors.some(([x, y, z]) => Math.hypot(p.x - x, p.y - y, p.z - z) < 0.0001)).toBe(true);
  }

  expect(normal.array.every(Number.isFinite)).toBe(true);
  expect(position.array.every(Number.isFinite)).toBe(true);
  const floor = position.count - 1;
  expect(position.getY(floor)).toBeGreaterThan(position.getY(floor - 1));
  expect(normal.getY(floor)).toBeGreaterThan(0.99);
  expect(normal.getY(floor - 1)).toBeLessThan(-0.99);
  const interior = body.attributes.uv;
  let stray = 0;

  for (let i = 0; i < position.count; i++) {
    if (interior.getX(i) < 0 && (toTaste.getW(i) < 17 || toRidge.getX(i) === 0)) stray++;
  }

  expect(stray).toBe(0);
  const edges = new Set<number>();
  const indices = body.index!.array;

  for (let i = 0; i < indices.length; i++) {
    const a = indices[i];
    const b = indices[i % 3 === 2 ? i - 2 : i + 1];

    if (!edges.delete(a * position.count + b)) edges.add(b * position.count + a);
  }

  expect(edges.size).toBe(0);
  expect(position.count - indices.length / 6).toBe(2);
  body.dispose();
}
test('the open vessel closes through all 43 measurements', () => check(shinoData, 43));
test('single, untracked, two tips and a missing infusion retain placement', () => {
  const first = { ...shinoData.groups[0], picks: ['moss'], intensities: {} };
  check({ ...shinoData, groups: [first] }, 1);
  check({ ...shinoData, tracking: false, groups: [{ ...first, number: undefined }] }, 1);
  check(
    {
      ...shinoData,
      groups: [
        first,
        { ...first, number: 3, picks: ['moss', 'almond'], intensities: { moss: 1, almond: 5 } },
      ],
    },
    3,
  );
  expect(
    ridgedBody(sceneGeometry({ data: { ...shinoData, groups: [] }, style: 'shino' })),
  ).toBeUndefined();
});
test('dense long series and adjacent measurements stay distinct', () => {
  const picks = sceneGeometry({ style: 'shino', data: shinoData }).outer.map((p) => p.id);
  check(
    {
      ...shinoData,
      groups: Array.from({ length: 18 }, (_, i) => ({
        ...shinoData.groups[0],
        number: i + 1,
        picks: i === 0 ? picks : ['moss'],
      })),
    },
    picks.length + 17,
  );
});

test('editing one score moves only its measured tip and unset uses the level four radius', () => {
  function points(score?: 1 | 4 | 5) {
    const group = {
      ...shinoData.groups[0],
      picks: ['moss', 'almond'],
      intensities: score ? { moss: score } : {},
    };
    const data = { ...shinoData, groups: [group] };
    check(data, 2);
    const { planes } = sceneGeometry({ style: 'shino', data, placement: 'wheel' });
    return Object.fromEntries(planes[0].points.map((p) => [p.id, p.radius]));
  }
  expect(points()).toEqual(points(4));
  expect(points(1).moss).toBeLessThan(points(5).moss);
  expect(points(1).almond).toEqual(points(5).almond);
});

test('the wall follows one-sided, turning and single-note infusions', () => {
  const { oneSide, turning, oneNote } = openCupSamples;
  check(oneSide, 19);
  check(turning, 15);
  check(oneNote, 3);
  const { planes } = sceneGeometry({ style: 'shino', data: turning });
  const angles = [-Math.PI / 2, Math.PI / 4, Math.PI * 1.25];
  const first = contour(angles, planes[0]);
  const last = contour(angles, planes[4]);
  expect(first[1]).toBeGreaterThan(first[2] * 2);
  expect(last[2]).toBeGreaterThan(last[1] * 2);
  expect(first[0]).toBeGreaterThan(0);
});

test('half turns fold inward and positions do not depend on the sampling seam', () => {
  const data = {
    ...shinoData,
    groups: [{ number: 1, picks: ['moss', 'almond'], fields: [], intensities: {} }],
  };
  const { planes } = profileGeometry(
    data,
    undefined,
    'wheel',
    new Map([
      ['moss', 0],
      ['almond', Math.PI],
    ]),
  );
  const samples = contour([-turn / 4, 0, turn / 4, turn / 2], planes[0]);
  expect(samples[0]).toBeCloseTo(samples[2]);
  expect(samples[0]).toBeGreaterThan(0);
  expect(samples[0]).toBeLessThan(samples[1] * 0.6);
  expect(samples[0]).toBeCloseTo(contour([0.75 * turn], planes[0])[0]);
});

test('one continuous wall spans missing levels and the inside stays clear of the outside', () => {
  const groups = ([5, undefined, 1] as const).map((score, i) => ({
    number: [1, 3, 4][i],
    picks: ['moss'],
    fields: [],
    intensities: score ? { moss: score } : {},
  }));
  const data = { ...shinoData, groups };
  check(data, 3);
  const { planes } = sceneGeometry({ style: 'shino', data });
  const sections = planes.map((p) => ({ height: p.height, radii: [p.points[0].radius] }));
  expect(sections.map((s) => s.height)).toEqual([0, 170, 255]);
  expect(sections.map((s) => s.radii[0])).toEqual([171, 136.8, 34.2]);
  const outer = wall(sections);
  expect(outer.every((r, i) => !i || r.radii[0] <= outer[i - 1].radii[0])).toBe(true);
  const rings = cup(sections);
  expect(rings.filter((r) => !r.gap).map((r) => r.height)).toEqual([0, 170, 255]);
  const peak = Math.max(...rings.map((r) => r.height));
  expect(peak).toBeGreaterThan(255);

  for (const inner of rings.filter((r) => r.depth > 0)) {
    const outside = rings.find((r) => r.height === inner.height && r.depth === 0);
    expect(inner.radii[0]).toBeGreaterThan(0);

    if (outside) expect(inner.radii[0]).toBeLessThan(outside.radii[0]);
  }
});
