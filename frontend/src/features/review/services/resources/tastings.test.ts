import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import { readTasting, correctTasting } from '@/features/review/services/resources/tastings';
import type {
  CorrectionBody,
  CorrectionResponse,
  DetailResponse,
} from '@/features/review/types/resources';
import type { ResponseObserver } from '@/shared/http';
import { observeContracts, type ContractEvent } from '@/shared/http/validation/dispatch';

const leaf = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
const detail: DetailResponse = {
  id: 8,
  started_at: '2026-03-15T13:00:00Z',
  saved_at: '2026-03-15T15:00:00Z',
  tracking: true,
  tea: { id: 2, type: 1, type_name: 'Green', name: 'Spring', archived_at: null },
  wheel: {
    id: 3,
    revision: 1,
    published: '2026-03-01T04:00:00Z',
    root: {
      color: 'white',
      children: [{ kind: 'leaf', id: leaf, en: 'Rose', ua: 'Троянда', color: '' }],
    },
  },
  groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 3 }, seconds: 15 }],
};

const request = vi.fn<typeof fetch>();
const events: ContractEvent[] = [];
const path = '/api/v2/tastings/8/';
const proof = '"detail-1"';

beforeEach(() => {
  events.length = 0;
  vi.stubGlobal('fetch', request.mockReset());
  return observeContracts((event) => events.push(event));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('read and correct carry the observed proof and preserve immutable observations', async () => {
  expectTypeOf(readTasting).returns.toEqualTypeOf<Promise<DetailResponse>>();
  expectTypeOf(correctTasting).returns.toEqualTypeOf<Promise<CorrectionResponse>>();
  expectTypeOf(correctTasting).parameter(1).toEqualTypeOf<CorrectionBody>();
  expectTypeOf<{ groups: { picks: string[] }[] }>().not.toMatchTypeOf<CorrectionBody>();
  const corrected = {
    ...detail,
    notes: '',
    rating: null,
    groups: [{ ...detail.groups[0], seconds: 20, weight: null }],
  };
  const change = {
    notes: '',
    rating: null,
    groups: [{ number: 1, seconds: 20, weight: null }],
  } satisfies CorrectionBody;
  const before = structuredClone(change);
  const observe = vi.fn<ResponseObserver>();
  request
    .mockResolvedValueOnce(Response.json(detail, { headers: { ETag: proof } }))
    .mockResolvedValueOnce(Response.json(corrected, { headers: { ETag: '"detail-2"' } }));
  expect(await readTasting(8, observe)).toEqual(detail);
  expect(await correctTasting(8, change, proof, observe)).toEqual(corrected);
  expect(change).toEqual(before);
  expect(request.mock.calls).toEqual([
    [path, expect.objectContaining({ method: 'GET', body: undefined })],
    [
      path,
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify(before),
        headers: expect.objectContaining({ 'Content-Type': 'application/json', 'If-Match': proof }),
      }),
    ],
  ]);
  expect(observe.mock.calls.map(([r]) => [r.status, r.headers.get('etag')])).toEqual([
    [200, proof],
    [200, '"detail-2"'],
  ]);
  expect(events).toEqual(
    ['GET', 'PATCH'].map((method) => ({
      method,
      path: '/api/v2/tastings/{id}/',
      media: 'application/json',
      status: 200,
      outcome: 'valid',
    })),
  );
});

test('corrections reject extra observation fields, unsafe IDs and unconfirmed edits before dispatch', async () => {
  for (const change of [
    {},
    { notes: '', tracking: true },
    { rating: 5, tea: 2 },
    { notes: 'x', wheel: 3 },
    { rating: 2.5 },
    { groups: detail.groups },
    { groups: [{ number: 1, picks: [] }] },
    { groups: [{ number: 1, seconds: 5, intensities: {} }] },
    { groups: [{ number: 1 }] },
    { groups: [{ seconds: NaN }] },
    {
      groups: [
        { number: 1, seconds: 5 },
        { number: 1, weight: 1 },
      ],
    },
  ]) {
    await expect(correctTasting(8, change, proof)).rejects.toThrow();
  }

  for (const id of [-1, 0, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    await expect(readTasting(id)).rejects.toThrow();
    await expect(correctTasting(id, { rating: null }, proof)).rejects.toThrow();
  }

  await expect(correctTasting(8, { rating: null }, '*')).rejects.toThrow('ETag');
  expect(request).not.toHaveBeenCalled();
});

test('a schema-valid reply must identify this tasting and have a strong target tag', async () => {
  for (const read of [() => readTasting(8), () => correctTasting(8, { rating: 4 }, proof)]) {
    request.mockResolvedValueOnce(Response.json(detail));
    await expect(read()).rejects.toThrow('ETag');
    request.mockResolvedValueOnce(
      Response.json({ ...detail, id: 9 }, { headers: { ETag: proof } }),
    );
    await expect(read()).rejects.toThrow('Unexpected tasting');
  }

  expect(events.map((event) => event.outcome)).toEqual(['valid', 'valid', 'valid', 'valid']);
});

test('a stale correction preserves the typed problem without fetching a new proof or retrying', async () => {
  const problem = {
    type: 'urn:tea-taster:problem:precondition-failed',
    title: 'Precondition failed',
    status: 412,
    detail: 'Refresh the current version',
  };
  request.mockResolvedValueOnce(
    Response.json(problem, {
      status: 412,
      headers: { 'Content-Type': 'application/problem+json' },
    }),
  );
  await expect(correctTasting(8, { rating: 3 }, proof)).rejects.toMatchObject({
    status: 412,
    problem,
  });
  expect(request).toHaveBeenCalledOnce();
  expect(events).toEqual([
    {
      path: '/api/v2/tastings/{id}/',
      method: 'PATCH',
      status: 412,
      media: 'application/problem+json',
      outcome: 'valid',
    },
  ]);
});
