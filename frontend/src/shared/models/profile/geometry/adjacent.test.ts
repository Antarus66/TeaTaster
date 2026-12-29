import { expect, test } from 'vitest';
import { adjacentPairs, profileGeometry } from '@/shared/models/profile';
import { glazedCup } from '@stories/profile/glazedCup';

test('only equal published selections at consecutive numbers pair, regardless of order', () => {
  const groups = [20, 1, 19, 3, 5, 6, 8, 10].map((number) => ({
    number,
    fields: [],
    picks: number === 3 ? [] : number === 6 ? ['jasmine'] : ['moss'],
  }));
  const { planes } = profileGeometry({ ...glazedCup, groups });
  const points = planes.flatMap((plane) => plane.points);
  const samePosition = { ...points[1], number: 2, id: 'other' };
  const pairs = adjacentPairs([...points, samePosition, { ...points[1], number: undefined }]);
  expect(pairs).toHaveLength(1);
  expect(pairs[0].from).toBe(points[2]);
  expect(pairs[0].to).toBe(points[0]);
  expect(pairs[0].to).toMatchObject({ number: 20, recorded: undefined, level: 4 });
  expect(adjacentPairs([points[1]])).toEqual([]);
});
