import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { useHistory } from '@/features/history/hooks/useHistory';
import { loadHistory, loadTrash, restoreTasting } from '@/features/history/services/historyService';
import { purgeTrash } from '@/features/history/services/purgeConfirmed';
import type {
  HistoryResponse,
  TrashPageResponse,
  TrashQuery,
} from '@/features/history/types/history.types';

const request = vi.fn<typeof fetch>();
const current = () => true;
const tea = { id: 4, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
const summary = { id: 7, tea, started_at: '2026-01-21T11:23:15Z', tracking: true };
const version = (id: number) => '7f24a845-3786-484e-91e8-' + String(id).padStart(12, '0');
const entry = (id: number) => ({ id, entry_version: version(id) });
const aroma = { id: '855e7d94-6855-45da-8a08-257d8af078b1', en: 'Tea', ua: 'Чай' };

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('timeline preserves totals and optional labels, encoding dates, numeric filters and zone', async () => {
  const history: HistoryResponse = {
    total: 82,
    results: [{ ...summary, choices: [{ ...aroma, color: '#67aa11', cs: 'Čaj' }] }],
    aromas: [aroma],
  };
  const kinds = [{ id: 2, name: 'Green' }];
  request.mockResolvedValueOnce(Response.json(history)).mockResolvedValueOnce(Response.json(kinds));
  const filters = {
    start: '2026-01-18',
    end: '2026-02-01',
    type: '2',
    rating: '4',
    name: 'a & b',
    aroma: aroma.id,
  };
  const [timeline, types] = await loadHistory(filters, 3);
  const url = new URL(String(request.mock.calls[0][0]), 'http://localhost');
  expect(url.pathname).toBe('/api/v1/tastings/');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    ...filters,
    page: '3',
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  expect(request.mock.calls[1][0]).toBe('/api/v1/tea-types/');
  expect(types).toEqual(kinds);
  expect(timeline).toEqual({
    ...history,
    results: [{ ...history.results[0], rating: null, tea: { ...tea, producer: '', year: null } }],
  });
});

test('trash uses its own page, preserves cursor encoding and stops after obsolescence', async () => {
  const cursor: TrashQuery['cursor'] = 'a:/?';
  const first: TrashPageResponse = { results: [{ ...summary, ...entry(7) }], next: cursor };
  request
    .mockResolvedValueOnce(Response.json(first))
    .mockResolvedValueOnce(
      Response.json({ results: [{ ...summary, ...entry(8), rating: 5 }], next: null }),
    )
    .mockResolvedValueOnce(Response.json(first));
  const rows = await loadTrash(current);
  expect(rows.map((row) => [row.id, row.rating, row.entry_version])).toEqual([
    [7, null, version(7)],
    [8, 5, version(8)],
  ]);
  expect(request.mock.calls[1][0]).toBe('/api/v1/trash/?cursor=a%3A%2F%3F');
  await expect(loadTrash(() => false)).rejects.toThrow('Obsolete request');
  expect(request).toHaveBeenCalledTimes(3);
});

test('a later page missing proof cannot make even the first page purgeable', async () => {
  request
    .mockResolvedValueOnce(Response.json({ results: [{ ...summary, ...entry(7) }], next: 'more' }))
    .mockResolvedValueOnce(Response.json({ results: [{ ...summary, id: 8 }], next: null }));
  await expect(loadTrash(current)).rejects.toThrow();
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual(['GET', 'GET']);
});

test('stale entries stop the purge without retrying a later batch', async () => {
  request.mockResolvedValueOnce(Response.json({ detail: 'Stale' }, { status: 409 }));
  await expect(
    purgeTrash(
      Array.from({ length: 101 }, (_, i) => entry(i + 1)),
      current,
    ),
  ).rejects.toMatchObject({
    status: 409,
  });
  expect(request).toHaveBeenCalledOnce();
});

test('restore and purge use POST, empty successes and the confirmed snapshot in batches', async () => {
  request.mockImplementation(async () => new Response(null, { status: 204 }));
  await restoreTasting(7);
  const ids = Array.from({ length: 201 }, (_, i) => i + 1);
  const payload = (batch: number[]) =>
    JSON.stringify({
      ids: batch,
      entry_versions: Object.fromEntries(batch.map((id) => [id, version(id)])),
    });
  await purgeTrash(ids.map(entry), current);
  expect(request.mock.calls.map(([path, init]) => [path, init?.method, init?.body])).toEqual([
    ['/api/v1/tastings/7/restore/', 'POST', undefined],
    ['/api/v1/trash/empty/', 'POST', payload(ids.slice(0, 100))],
    ['/api/v1/trash/empty/', 'POST', payload(ids.slice(100, 200))],
    ['/api/v1/trash/empty/', 'POST', payload([201])],
  ]);
});

test('a late timeline cannot replace the latest page', async () => {
  const delayed = Promise.withResolvers<Response>();
  const newest = { total: 25, results: [], aromas: [] };
  request
    .mockReturnValueOnce(delayed.promise)
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json(newest))
    .mockResolvedValueOnce(Response.json([]));
  const { result } = renderHook(useHistory);
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  act(() => result.current.goToPage(2));
  await waitFor(() => expect(result.current.data).toEqual(newest));
  await act(async () => delayed.resolve(Response.json({ ...newest, total: 1 })));
  expect(result.current.page).toBe(2);
  expect(result.current.data).toEqual(newest);
  expect(result.current.pending).toBe(false);
});
