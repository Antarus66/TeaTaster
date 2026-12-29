import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import { readTimelineV2 } from '@/features/history/services/resources/timeline';
import type { TimelineQueryV2, TimelineResponseV2 } from '@/features/history/types/resources';
import type { ResponseObserver } from '@/shared/http';
import { ContractError } from '@/shared/http/validation/dispatch';

const request = vi.fn<typeof fetch>();
const aroma = { id: '855e7d94-6855-45da-8a08-257d8af078b1', en: 'Tea', ua: 'Чай', cs: 'Čaj' };
const tea = { id: 2, name: 'Spring Mist', type: 1, type_name: 'Green', archived_at: null };
const row = {
  id: 7,
  tea,
  started_at: '2026-03-01T10:00:00Z',
  tracking: true,
  profile: { publication_id: 1, groups: [{ number: 1, picks: [aroma.id] }] },
  choices: [{ ...aroma, color: '#67aa11' }],
};
const timeline: TimelineResponseV2 = {
  total: 41,
  results: [row],
  aromas: [aroma],
  profile_faces: [
    { publication_id: 1, revision: 1, drawing: { slots: row.choices, bands: [], color: 'white' } },
  ],
};

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('the v2 timeline checks numeric filters before encoding and preserves totals and labels', async () => {
  expectTypeOf<{ rating: string }>().not.toExtend<TimelineQueryV2>();
  expectTypeOf<{ page: string }>().not.toExtend<TimelineQueryV2>();
  expectTypeOf<{ type: string }>().not.toExtend<TimelineQueryV2>();
  const onResponse = vi.fn<ResponseObserver>();
  const query: TimelineQueryV2 = {
    zone: 'Europe/Prague',
    name: 'Mist & Leaf',
    producer: 'A+B',
    type: 1,
    rating: 4,
    start: '2026-02-01',
    end: '2026-03-01',
    aroma: aroma.id,
    page: 3,
  };
  request.mockResolvedValueOnce(Response.json(timeline));
  await expect(readTimelineV2(query, onResponse)).resolves.toEqual(timeline);
  const path =
    '/api/v2/tastings/?zone=Europe%2FPrague&name=Mist+%26+Leaf&producer=A%2BB&type=1&rating=4&start=2026-02-01&end=2026-03-01&aroma=' +
    aroma.id +
    '&page=3';
  expect(request).toHaveBeenCalledWith(
    path,
    expect.objectContaining({ method: 'GET', body: undefined }),
  );
  expect(onResponse.mock.calls[0][0].status).toBe(200);
  expect(onResponse.mock.calls[0][0].headers.get('Content-Type')).toBe('application/json');
});

test('empty filters omit the query and ignored responses still require the timeline shape', async () => {
  request.mockResolvedValueOnce(Response.json({ aromas: [], total: 0 }));
  await expect(readTimelineV2({ page: undefined })).rejects.toBeInstanceOf(ContractError);
  expect(request.mock.calls[0][0]).toBe('/api/v2/tastings/');
});

test('a wider query object cannot put private fields into the URL', async () => {
  const wider = { name: 'Tea', notes: 'private' };
  await expect(readTimelineV2(wider)).rejects.toThrow('Unknown timeline filter');
  expect(request).not.toHaveBeenCalled();
});

test('invalid numeric filters fail before fetching', async () => {
  for (const query of [
    { type: 0 },
    { page: 1.5 },
    { type: Number.MAX_SAFE_INTEGER + 1 },
    { rating: 6 },
  ]) {
    await expect(readTimelineV2(query)).rejects.toThrow();
  }

  expect(request).not.toHaveBeenCalled();
});

test('a valid-shaped timeline cannot silently repeat or round a tasting ID', async () => {
  for (const results of [[row, row], [{ ...row, id: Number.MAX_SAFE_INTEGER + 1 }]]) {
    request.mockResolvedValueOnce(Response.json({ ...timeline, results }));
    await expect(readTimelineV2()).rejects.toThrow();
  }
});
