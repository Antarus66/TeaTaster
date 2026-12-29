import { expect, test } from 'vitest';
import { sceneGeometry, sceneLabels, sceneCamera } from '@/design-system/wheels/rendering/scene';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import type { ProfileGroup, Selection } from '@/shared/types/profile';
import { maxRadius } from '@/shared/models/profile';
import { crowns, layers } from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import { clouds } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';

const style = 'cloudy-mountains';
const all = { kind: 'all' } as const;
function read(
  groups: readonly ProfileGroup[],
  select: Selection = all,
  placement: 'wheel' | 'raised' = 'raised',
) {
  const data = { tree: flowingTree, tracking: !!groups[0]?.number, groups };
  const model = sceneGeometry({ style, face: style, data, placement });
  const labels = sceneLabels(model, 'en', style);
  const banks = layers(model, labels, select);
  const points = banks.flatMap((b) => b.points);
  return { banks, points, tips: crowns(points), model, labels };
}
const pick = { fields: [], picks: ['jasmine'] };
const groups = [
  { ...pick, number: 1 },
  { ...pick, number: 3, intensities: { jasmine: 4 } },
  { ...pick, number: 20, picks: ['coffee'] },
] as const;
test('the published tree and score status survive grouping and selection', () => {
  const { model, labels, points, tips } = read(groups);
  expect(points.map((p) => p.recorded)).toEqual([undefined, 4, undefined]);
  expect(points[0]).toMatchObject({
    ...model.planes[0].points[0],
    radius: (maxRadius * 4) / 5,
    color: labels.get('jasmine')?.color,
  });
  expect(tips).toHaveLength(2);
  expect(read(groups, { kind: 'aroma', id: 'jasmine' }).points).toEqual(points.slice(0, 2));
  expect(read(groups, { kind: 'group', number: 3 }).points).toEqual([points[1]]);
  expect(read(groups, { kind: 'cell', number: 3, id: 'coffee' }).points).toEqual([]);
  expect(read([{ ...pick, picks: ['group-3-0'] }]).points).toEqual([]);
  expect(read([pick], all, 'wheel').points[0]).toMatchObject({ y: 0, number: undefined });
  expect(read([pick]).points[0].y).toBe(55);
  const other = read([{ ...pick, picks: ['coffee'] }]);
  expect(other.points[0].color).toBe(other.labels.get('coffee')?.color);
  expect(other.points[0].angle).not.toBe(points[0].angle);
  expect(sceneCamera(style)).toEqual({ azimuth: -0.81, tilt: 0.235, zoom: 1 });
});
test('a weaker score changes fullness without moving the tip or another volume', () => {
  const sample = (jasmine: 2 | 3) =>
    read([
      { ...pick, number: 1, intensities: { jasmine } },
      { ...pick, number: 3, intensities: { jasmine: 5 } },
    ]);
  const before = sample(3);
  const after = sample(2);
  expect(before.tips[0]).toMatchObject({ ...after.tips[0], fullness: 8 });
  expect(after.tips[0].fullness).toBe(7);
  expect(clouds(before.banks.slice(1))).toEqual(clouds(after.banks.slice(1)));
  expect(clouds(before.banks)[0]).not.toEqual(clouds(after.banks)[0]);
});
test('each rounded body stays within its own infusion interval', () => {
  const { banks, points } = read(groups);
  expect(points.map((p) => p.y)).toEqual([0, (2 * 425) / 19, 425]);
  const solid = clouds(banks);
  expect(solid.length).toBeGreaterThan(0);
  expect(solid.every((b) => points.some((p) => Math.abs(p.y - b.y) + b.height < 425 / 38))).toBe(
    true,
  );
  expect(clouds(read([]).banks)).toEqual([]);
  const extra = read([...groups, { ...pick, number: 4 }]);
  expect(clouds(extra.banks).length).toBeGreaterThan(solid.length);
  expect(clouds(extra.banks.filter((b) => b.number !== 4))).toEqual(solid);
});

test('every billow contains the common center, even at opposite bearings and extreme scores', () => {
  const { banks } = read([
    {
      ...pick,
      number: 1,
      picks: ['jasmine', 'coffee', 'moss'],
      intensities: { jasmine: 5, coffee: 1, moss: 3 },
    },
  ]);
  const [bank] = banks;
  const body = clouds(banks);
  expect(bank.points).toHaveLength(3);

  for (const lobe of body) {
    const horizontal = Math.hypot(lobe.x, lobe.z) / lobe.length;
    const vertical = (lobe.y - bank.height) / lobe.height;
    expect(horizontal ** 2 + vertical ** 2).toBeLessThan(1);
  }

  expect(clouds(banks, () => false)).toEqual([]);
});
