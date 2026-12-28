import { expect, test } from 'vitest';

import { termsForSave } from '@/features/account/models/termsForSave';

test.each([
  ['current', 'proceed'],
  ['notice', 'proceed'],
  ['dismissed', 'proceed'],
  ['waiting', 'waiting'],
  ['registration', 'review'],
  ['required', 'review'],
  ['unavailable', 'review'],
] as const)('an offered %s decision maps to %s before saving', (state, expected) => {
  expect(termsForSave(state)).toBe(expected);
});
