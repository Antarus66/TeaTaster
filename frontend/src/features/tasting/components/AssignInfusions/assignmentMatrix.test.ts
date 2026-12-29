import { expect, test } from 'vitest';

import { AromaTree } from '@/shared/models/wheel';
import {
  assignmentSummary,
  setInfusion,
} from '@/features/tasting/components/AssignInfusions/assignmentMatrix';

const ids = ['lemon', 'rose'];
const aromas = new AromaTree({
  color: 'white',
  children: ids.map((id) => ({ id, kind: 'leaf', en: id, ua: id, color: 'white' })),
}).leaves();

test('fill and correct a column without duplicating assignments or changing the input', () => {
  const initial = { lemon: [1, 20], rose: [20] };
  const partial = assignmentSummary(aromas, initial, 'en', 0);
  expect(partial.columns[0]).toEqual({ number: 1, selected: 1, state: 'mixed' });
  expect(partial.columns[1].state).toBe('none');
  const filled = setInfusion(initial, ids, 1, true);
  expect(filled).toEqual({ lemon: [1, 20], rose: [1, 20] });
  expect(initial.rose).toEqual([20]);
  expect(assignmentSummary(aromas, filled, 'en', 0).columns[0].state).toBe('all');
  const corrected = setInfusion(filled, ['lemon'], 1, false);
  expect(assignmentSummary(aromas, corrected, 'en', 0).columns[0].state).toBe('mixed');
  expect(corrected).toEqual({ lemon: [20], rose: [1, 20] });
});

test('clearing one range preserves other assignments and the last empty row', () => {
  const filled = setInfusion({ lemon: [1], rose: [1] }, ids, 20, true);
  const last = setInfusion(filled, ids, 1, false);
  const summary = assignmentSummary(aromas, last, 'en', 15);
  expect(summary.columns[4]).toEqual({ number: 20, selected: 2, state: 'all' });
  expect(summary.occupied).toEqual([false, false, false, true]);
  expect(summary.incomplete).toBe(false);
  const empty = setInfusion(last, ids, 20, false);
  expect(empty).toEqual({ lemon: [], rose: [] });
  expect(assignmentSummary(aromas, empty, 'en', 15)).toMatchObject({
    incomplete: true,
    occupied: [false, false, false, false],
  });
});

test('only retained editable rows count on resume, including when one or none remain', () => {
  const initial = { honey: [1, 3], lemon: [] };
  const single = assignmentSummary(aromas, initial, 'en', 0);
  expect(single.rows.map(({ id }) => id)).toEqual(['lemon']);
  expect(single.columns[0].state).toBe('none');
  expect(single.occupied[0]).toBe(false);
  const filled = setInfusion(initial, ids, 1, true);
  expect(filled).toEqual({ honey: [1, 3], lemon: [1] });
  expect(assignmentSummary(aromas, filled, 'en', 0).columns[0].state).toBe('all');
  expect(setInfusion(filled, ids, 1, false)).toEqual(initial);
  const removed = assignmentSummary(aromas, { honey: [1, 3] }, 'en', 0);
  expect(removed.rows).toHaveLength(0);
  expect(removed.incomplete).toBe(false);
});
