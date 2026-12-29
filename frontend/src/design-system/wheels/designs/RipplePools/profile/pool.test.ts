import { expect, test } from 'vitest';
import { profileGeometry, maxRadius } from '@/shared/models/profile';
import { profileFixtures } from '@stories/profile/profileFixtures';
import { coastline } from '@/design-system/wheels/designs/RipplePools/profile/pool';

const [first, second] = profileGeometry(profileFixtures.spring).planes;
const [stone, neighbor] = first.points;

test('a pool follows the measured stones, including the wrap across north', () => {
  const coast = coastline(first.points);
  expect(first.points.length).toBeGreaterThan(1);

  for (const point of first.points) expect(coast).toContain(point);

  for (const { x, z, y } of coast) {
    expect(Math.hypot(x, z)).toBeLessThanOrEqual(maxRadius + 1e-8);
    expect(y).toBe(stone.y);
  }

  expect(coastline([stone, neighbor])).not.toEqual(coastline([stone]));
  expect(coastline(second.points)).not.toEqual(coast);
});

test('empty infusions leave the sheet clear and a lone stone returns symmetrically', () => {
  expect(coastline([])).toEqual([]);
  const coast = coastline([stone]);
  expect(coast[0]).toBe(stone);

  for (let i = 1; i < coast.length; i++) {
    const opposite = coast[coast.length - i];
    expect(Math.hypot(coast[i].x, coast[i].z)).toBeCloseTo(Math.hypot(opposite.x, opposite.z), 10);
  }
});
