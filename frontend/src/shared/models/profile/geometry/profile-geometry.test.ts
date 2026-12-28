import { expect, it } from 'vitest';

import type { Intensity } from '@/shared/types/tasting';
import { AromaTree, flowingLayout } from '@/shared/models/wheel';

import type { ProfilePoint } from '@/shared/types/profile';
import { maxRadius, profileGeometry } from '@/shared/models/profile/geometry/index';
import { polar, sampleGap, turn, type Vertex } from '@/shared/models/profile/geometry/folds';
import { profileFixtures as fixtures } from '@stories/profile/profileFixtures';

const radius = (v: Vertex) => Math.hypot(v.x, v.z);
const angle = (v: Vertex) => (Math.atan2(v.x, -v.z) + turn) % turn;

it('projects the wide midpoint of each glazed sector independently of compact label placement', () => {
  const raw = (id: string) => ({ id, en: id, ua: id, color: '' });
  const tree = new AromaTree({
    color: 'white',
    children: ['a', 'b', 'c'].map((id, index) => ({
      ...raw(id),
      kind: 'category',
      children: [
        {
          ...raw(id + '-group'),
          kind: 'category',
          children: Array.from({ length: index + 2 }, (_, i) => ({
            ...raw(id + i),
            kind: 'leaf',
          })),
        },
      ],
    })),
  });
  const picks = tree.leaves().map(({ id }) => id);
  const data = {
    tree,
    tracking: true,
    groups: [
      { number: 1, picks, fields: [] },
      { number: 3, picks: ['a0'], fields: [], intensities: { a0: 2 as const } },
    ],
  };
  const { planes } = profileGeometry(data, 'flowing');
  const wide = flowingLayout(tree, false).families.flatMap((f) => f.parts[0].leaves);
  const compact = flowingLayout(tree, true).families[0].parts[0].leaves[0];
  expect(compact.angle).not.toBeCloseTo(wide[0].angle);
  expect(planes[0].points.map((p) => p.id)).toEqual(picks);
  planes[0].points.forEach((point, i) => {
    expect(angle(point)).toBeCloseTo((((wide[i].angle + 360) % 360) * turn) / 360, 10);
  });
  expect(planes[1].points[0].angle).toBe(planes[0].points[0].angle);
  expect(planes[1].points[0]).toMatchObject({ number: 3, level: 2 });
  expect(planes[1].points[0].radius).toBeCloseTo(maxRadius * 0.4);
});

it('uses the pinned slot order, even with retired IDs, tied translations, and inner picks', () => {
  const leaf = (id: string) => ({ id, en: 'Rain', ua: 'Дощ', color: '', kind: 'leaf' as const });
  const tree = new AromaTree({
    color: '',
    children: ['retired', 'a', 'b', 'c', 'd'].map(leaf),
  });
  const { planes, outer } = profileGeometry({
    tree,
    tracking: false,
    groups: [{ picks: ['c', 'missing', 'retired'], fields: [] }],
  });
  expect(outer).toHaveLength(5);
  expect(planes[0].points.map((p) => [p.id, p.angle])).toEqual([
    ['retired', (turn * 0.5) / 5],
    ['c', (turn * 3.5) / 5],
  ]);
  const full = profileGeometry(fixtures.spring);
  expect(full.outer).toHaveLength(120);
  expect(full.planes.map((p) => p.points.length)).toEqual([6, 8, 8, 8, 7, 5]);

  for (const plane of full.planes) {
    for (const point of plane.points) {
      const index = full.outer.findIndex((leaf) => leaf.id === point.id);
      expect(point.angle).toBeCloseTo((turn * (index + 0.5)) / 120, 10);
    }
  }

  expect(profileGeometry(fixtures.inner).planes[0]).toMatchObject({
    points: [],
    faces: [],
    outline: [],
  });
  expect(profileGeometry(fixtures.unavailable).planes.flatMap((p) => p.points)).toEqual([]);
});

it('plots all five fractions on a common scale, retaining the difference between unset and recorded 4', () => {
  const { points } = profileGeometry(fixtures.levels).planes[0];
  const inPickOrder = fixtures.levels.groups[0].picks.map((id) => points.find((p) => p.id === id)!);
  expect(inPickOrder.map((p) => p.recorded)).toEqual([1, 2, 3, 4, 5, undefined]);
  expect(inPickOrder.map((p) => p.level)).toEqual([1, 2, 3, 4, 5, 4]);
  inPickOrder.forEach((point) =>
    expect(radius(point)).toBeCloseTo((maxRadius * point.level) / 5, 10),
  );
  expect(inPickOrder[3].radius).toEqual(inPickOrder[5].radius);
});

it('keeps 5 → unset → 1 across filtering, clearing and legacy maps, without mutating groups', () => {
  const groups = ([5, undefined, 1] as const).map((score, i) => ({
    number: i + 1,
    picks: ['0'],
    fields: [],
    intensities: score ? { '0': score } : undefined,
  }));
  const before = structuredClone(groups);
  const original = profileGeometry({ ...fixtures.rated, groups });
  const points = original.planes.map((p) => p.points[0]);
  expect(points.map((p) => p.radius)).toEqual([maxRadius, 0.8 * maxRadius, maxRadius / 5]);
  expect(new Set(points.map((p) => p.angle)).size).toBe(1);
  expect(points.filter((p) => p.number === 3)[0].radius).toBe(maxRadius / 5);
  const cleared = profileGeometry({
    ...fixtures.rated,
    groups: [{ ...groups[0], intensities: {} }, ...groups.slice(1)],
  });
  expect(cleared.planes[0].points[0]).toMatchObject({ level: 4, recorded: undefined });
  expect(cleared.planes[1].points[0]).toEqual(points[1]);
  expect(cleared.planes[2].points[0]).toEqual(points[2]);
  expect(groups).toEqual(before);
});

it('anchors numbered geometry to the wheel and preserves the gap before the first observation', () => {
  const { planes, washes } = profileGeometry(fixtures.spring);
  expect(planes.map((p) => p.height)).toEqual([0, 85, 170, 255, 340, 425]);

  for (const { height, points, outline, faces } of planes) {
    const vertices = [...points, ...outline, ...faces.flatMap((f) => [f.root, f.ridge, ...f.side])];
    expect(vertices.every((v) => v.y === height)).toBe(true);
  }

  expect(washes).toHaveLength(5);

  for (const wash of washes) {
    const ys = wash.tints.flatMap((t) => t.path.map((v) => v.y));
    expect(Math.min(...ys)).toBe(planes[wash.lower - 1].height);
    expect(Math.max(...ys)).toBe(planes[wash.upper - 1].height);
  }

  const groups = fixtures.spring.groups;
  expect(profileGeometry({ ...fixtures.spring, groups: [groups[0]] }).planes).toEqual([planes[0]]);
  expect(profileGeometry({ ...fixtures.spring, groups: [groups[2]] }).planes).toEqual([planes[2]]);
  expect(profileGeometry(fixtures.empty)).toMatchObject({ planes: [], washes: [] });
});

it('grounds live sessions without numbering them or moving recorded infusions', () => {
  const [session] = profileGeometry(fixtures.session, undefined, 'wheel').planes;
  const [review] = profileGeometry(fixtures.session).planes;
  const [first] = profileGeometry(fixtures.levels, undefined, 'wheel').planes;
  expect(session.number).toBeUndefined();
  expect(first.number).toBe(1);
  expect(session.points).toEqual(review.points.map((point) => ({ ...point, y: 0 })));

  for (const plane of [session, first]) {
    expect(plane.height).toBe(0);
    expect(plane.points.length).toBeGreaterThan(0);
    expect(plane.outline.length).toBeGreaterThan(0);
    expect([...plane.points, ...plane.outline].every((vertex) => vertex.y === 0)).toBe(true);
  }

  expect(profileGeometry(fixtures.sparse, undefined, 'wheel').planes).toEqual(
    profileGeometry(fixtures.sparse).planes,
  );
});

it('spaces 1, 3 and 20 by actual number, including inner-only observations and a lone session', () => {
  const { planes } = profileGeometry(fixtures.sparse);
  expect(planes.map((p) => p.height)).toEqual([0, 850 / 19, 425]);
  const last = { ...fixtures.inner.groups[0], number: 20 };
  const partial = profileGeometry({
    ...fixtures.sparse,
    groups: [...fixtures.sparse.groups.slice(0, 2), last],
  });
  expect(partial.planes[1]).toEqual(planes[1]);
  expect(partial.planes[2]).toMatchObject({ height: 425, points: [] });
  const [session] = profileGeometry(fixtures.session).planes;
  expect(session).toMatchObject({ height: 55, number: undefined });

  for (const plane of [...planes, session]) {
    for (const p of plane.points) {
      expect(p.y).toBe(plane.height);
      expect(angle(p)).toBeCloseTo(p.angle, 10);
      expect(radius(p)).toBeCloseTo(p.radius, 10);
    }
  }
});

function peak(level: Intensity, angle: number): ProfilePoint {
  const radius = (maxRadius * level) / 5;
  return { id: String(angle), radius, angle, level, ...polar(angle, radius, 55) };
}

function checkGap(p: ProfilePoint, q: ProfilePoint) {
  const path = sampleGap(p, q);
  expect(path[0]).toBe(p);
  expect(path[path.length - 1]).toBe(q);
  const r = path.map(radius);
  const valley = r.indexOf(Math.min(...r));
  expect(valley).toBeGreaterThan(0);
  expect(valley).toBeLessThan(path.length - 1);
  expect(r[valley]).toBeGreaterThan(0);
  const span = q.angle - p.angle + (q.angle <= p.angle ? turn : 0);
  expect(angle(path[valley])).toBeCloseTo((p.angle + span / 2) % turn, 9);
  expect(r.slice(1).every((v, i) => (i < valley ? v < r[i] : v > r[i]))).toBe(true);
  expect(path.slice(1).every((v, i) => path[i].x * v.z - path[i].z * v.x > 0)).toBe(true);

  return path;
}

it('keeps one valley in each direction across the seam for all 25 level pairs, adjacent and opposite notes', () => {
  const levels = [1, 2, 3, 4, 5] as const;

  for (const a of levels) {
    for (const b of levels) {
      for (const gap of [3, 36, 90, 135, 159, 177, 180]) {
        const first = peak(a, (turn * 358.5) / 360);
        const next = peak(b, (turn * (gap - 1.5)) / 360);
        checkGap(first, next);
        checkGap(next, first);
      }
    }
  }

  const single = peak(1, turn / 13);
  checkGap(single, single);
});

it('joins the Spring Mist shoulders smoothly and closes the 135° and wide returns exactly', () => {
  const { planes } = profileGeometry(fixtures.spring);
  const pairs = [
    [2, 'osmanthus', '9'],
    [5, '10', 'moss'],
  ] as const;

  for (const [index, first, last] of pairs) {
    const { points } = planes[index];
    const p = points.find((v) => v.id === first)!;
    const q = points.find((v) => v.id === last)!;
    const degrees = (((q.angle - p.angle + turn) % turn) * 360) / turn;

    if (index === 2) {
      expect(degrees).toBeCloseTo(135);
    } else {
      expect(degrees).toBeGreaterThan(180);
    }

    const gap = checkGap(p, q);
    expect(sampleGap(p, q)).toEqual(gap);

    for (const [a, b] of [
      [p, gap[1]],
      [q, gap[gap.length - 2]],
    ]) {
      const radial = a.x * (b.x - a.x) + a.z * (b.z - a.z);
      expect(Math.abs(radial / (radius(a) * Math.hypot(b.x - a.x, b.z - a.z)))).toBeLessThan(0.08);
    }
  }
});

it('clips two faces at each measured peak and keeps decorative lines separate from observations', () => {
  const { planes, washes } = profileGeometry(fixtures.rated);

  for (const plane of planes) {
    expect(plane.faces).toHaveLength(2 * plane.points.length);

    for (const face of plane.faces) {
      expect(face.side[0]).toBe(plane.points.find((p) => p.id === face.id));
      expect(face.side.every((v) => plane.outline.includes(v))).toBe(true);
    }
  }

  expect(planes.flatMap((p) => p.points)).toHaveLength(5);
  expect(washes).toHaveLength(1);
  const { tints, lines } = washes[0];
  const vertices = (id: string) => tints.filter((t) => t.id === id).flatMap((t) => t.path);
  expect(Math.max(...vertices('1').map((v) => v.y))).toBeLessThan(42.5);
  expect(Math.min(...vertices('4').map((v) => v.y))).toBeGreaterThan(42.5);

  for (const plane of planes) {
    const p = plane.points.find((v) => v.id === '0')!;
    const end = vertices('0').find(
      (v) => v.y === plane.height && Math.abs(angle(v) - p.angle) < 1e-8,
    );
    expect(radius(end!)).toBeCloseTo(p.radius, 9);
  }

  expect(lines.flat().every((v) => v.y > 0 && v.y < 85 && radius(v) > 0 && !('id' in v))).toBe(
    true,
  );
  expect(profileGeometry(fixtures.sparse).washes).toEqual([]);
  const groups = [
    fixtures.rated.groups[0],
    { ...fixtures.inner.groups[0], number: 2 },
    { ...fixtures.rated.groups[1], number: 3 },
  ];
  expect(profileGeometry({ ...fixtures.rated, groups }).washes).toEqual([]);
  expect(profileGeometry(fixtures.many).washes).toHaveLength(19);
});
