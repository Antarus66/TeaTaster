import { expect, test } from 'vitest';
import { sceneGeometry } from '@/design-system/wheels/rendering/scene';
import { shinoData } from '@stories/profile/shino';
import { ridgedBody } from '@/design-system/wheels/designs/Shino/profile/kiln/ridges';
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
test('H closes through all 43 measurements', () => check(shinoData, 43));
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
