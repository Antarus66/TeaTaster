import { expect, it } from 'vitest';
import { placeCards } from '@/features/history/components/HistoryAlbum/placement';

it('starts on the left and breaks ties in timeline order', () => {
  expect(placeCards([], 16)).toEqual([]);
  expect(placeCards([432], 16)).toEqual([{ column: 1, top: 0 }]);
  expect(placeCards([432, 432, 432], 16)).toEqual([
    { column: 1, top: 0 },
    { column: 2, top: 0 },
    { column: 1, top: 448 },
  ]);
});
it('packs below the shorter neighbor in the selected album', () => {
  expect(placeCards([599, 432, 432, 432], 16)).toEqual([
    { column: 1, top: 0 },
    { column: 2, top: 0 },
    { column: 2, top: 448 },
    { column: 1, top: 615 },
  ]);
});
it('reuses the same column without accumulating rounding errors', () => {
  expect(placeCards([1100, 400.25, 400.5, 400], 16).at(-1)).toEqual({ column: 2, top: 832.75 });
});
