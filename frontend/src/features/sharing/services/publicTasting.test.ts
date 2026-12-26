import { afterEach, expect, test, vi } from 'vitest';

import { publicDisplay } from '@/features/sharing/models/publicDisplay';
import { readPublicTasting } from '@/features/sharing/services/publicTasting';
import type { PublicResponse } from '@/features/sharing/types/api';
import { adapt } from '@/shared/models/tasting';

const response: PublicResponse = {
  started_at: '2026-01-03T02:00:00Z',
  tracking: false,
  tea: { name: 'Spring', type_name: 'Green' },
  wheel: { revision: 2, root: null },
  groups: [{ picks: ['ae29d35d-34d4-40a5-98cd-81914da5eea1'] }],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

test('public reads encode the token as one segment and never project unexpected private fields', async () => {
  const request = vi.fn().mockResolvedValueOnce(
    Response.json({
      ...response,
      id: 8,
      owner: 'synthetic',
      saved_at: response.started_at,
      tea: { ...response.tea, id: 9, type: 2, archived_at: null },
      wheel: { ...response.wheel, id: 5, published: response.started_at },
      groups: [{ ...response.groups[0], id: 3 }],
    }),
  );
  vi.stubGlobal('fetch', request);
  const display = publicDisplay(await readPublicTasting('one/part?#'));
  expect(request).toHaveBeenCalledWith(
    '/api/v1/public/tastings/one%2Fpart%3F%23/',
    expect.objectContaining({ method: 'GET' }),
  );
  expect(display).toEqual({
    ...response,
    rating: null,
    tea: { ...response.tea, producer: '', year: null },
  });
  expect(display).not.toHaveProperty('notes');
  expect(adapt(display.wheel)).toBeNull();
});

test('null and absent public notes stay hidden while consented text is preserved', () => {
  expect(publicDisplay({ ...response, notes: null })).not.toHaveProperty('notes');
  expect(publicDisplay({ ...response, notes: 'Shared', rating: 5 })).toMatchObject({
    notes: 'Shared',
    rating: 5,
  });
});
