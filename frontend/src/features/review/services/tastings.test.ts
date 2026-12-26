import { afterEach, expect, test, vi } from 'vitest';

import { savedTasting } from '@/features/review/models/savedTasting';
import { correctTasting, readTasting, trashTasting } from '@/features/review/services/tastings';
import type { DetailResponse } from '@/features/review/types/api';
import { adapt } from '@/shared/models/tasting';

const leaf = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
const result: DetailResponse = {
  id: 8,
  started_at: '2026-03-15T13:00:00Z',
  saved_at: '2026-03-15T15:00:00Z',
  tracking: true,
  tea: { id: 2, type: 1, type_name: 'Green', name: 'Spring', archived_at: null },
  wheel: {
    id: 3,
    revision: 1,
    published: '2026-03-01T04:00:00Z',
    root: { children: [{ kind: 'leaf', id: leaf, en: 'Rose', ua: 'Троянда' }] },
  },
  groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 3 }, seconds: 15 }],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

test('detail preserves the pinned wheel and dates and retains fallback for unusable trees', async () => {
  const request = vi.fn().mockResolvedValueOnce(Response.json(result));
  vi.stubGlobal('fetch', request);
  const review = savedTasting(await readTasting(8));
  expect(request).toHaveBeenCalledWith(
    '/api/v1/tastings/8/',
    expect.objectContaining({ method: 'GET' }),
  );
  expect(review).toMatchObject({
    ...result,
    rating: null,
    tea: { ...result.tea, producer: '', year: null },
  });
  expect(review).not.toHaveProperty('notes');
  expect(adapt(review.wheel)?.leaves()[0].name).toBe('Rose');
  const missing = savedTasting({ ...result, wheel: { ...result.wheel, root: null } });
  expect(adapt(missing.wheel)).toBeNull();
});

test('correction only serializes metadata, leaving observations and the source group intact', async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...result, notes: '', rating: null }));
  vi.stubGlobal('fetch', request);
  const changes = {
    notes: '',
    rating: null,
    started_at: result.started_at,
    tea: result.tea,
    groups: [{ ...result.groups[0], seconds: 20, weight: null }],
  };
  const before = structuredClone(changes);
  const corrected = savedTasting(await correctTasting(8, changes));
  expect(request).toHaveBeenCalledTimes(1);
  const [[url, options]] = request.mock.calls;
  expect([url, options.method]).toEqual(['/api/v1/tastings/8/', 'PATCH']);
  expect(JSON.parse(options.body)).toEqual({
    notes: '',
    rating: null,
    groups: [{ number: 1, seconds: 20, weight: null }],
  });
  expect(changes).toEqual(before);
  expect(corrected).toMatchObject({ notes: '', rating: null, groups: result.groups });
});

test('trash posts the transport placeholder and consumes the empty 204', async () => {
  const request = vi.fn().mockResolvedValueOnce(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', request);
  await expect(trashTasting(8)).resolves.toBeUndefined();
  expect(request).toHaveBeenCalledWith(
    '/api/v1/tastings/8/trash/',
    expect.objectContaining({ method: 'POST', body: '{}' }),
  );
});
