import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';

import {
  loadTrashV2,
  purgeTrashV2,
  readTrashPageV2,
} from '@/features/history/services/resources/trash';
import type { PurgeBodyV2, TrashPageResponseV2 } from '@/features/history/types/resources';
import type { ResponseObserver } from '@/shared/http';
import { ContractError } from '@/shared/http/validation/dispatch';

const request = vi.fn<typeof fetch>();
const tea = { id: 2, name: 'Spring Mist', type: 1, type_name: 'Green', archived_at: null };
const entry = (id: number) => ({
  id,
  entry_version: 'da6379e2-c26b-4e8d-a71d-' + String(id).padStart(12, '0'),
});
const row = (id: number) => ({
  ...entry(id),
  tea,
  started_at: '2026-03-01T10:00:00Z',
  tracking: true,
});
const cursor = 'a:+/=&?';
const page = (id: number, next: string | null): TrashPageResponseV2 => ({
  results: [row(id)],
  next,
});

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('each versioned trash page preserves its cursor and occurrence identity', async () => {
  expectTypeOf<{ cursor: number }>().not.toExtend<Parameters<typeof readTrashPageV2>[0]>();
  const onResponse = vi.fn<ResponseObserver>();
  const first = page(8, cursor);
  const last = page(7, null);
  const link = '</api/v2/trash/?cursor=a%3A%2B%2F%3D%26%3F>; rel="next"';
  request
    .mockResolvedValueOnce(Response.json(first, { headers: { Link: link } }))
    .mockResolvedValueOnce(Response.json(last))
    .mockResolvedValueOnce(Response.json(last));
  await expect(loadTrashV2(undefined, onResponse)).resolves.toEqual([row(8), row(7)]);
  await expect(readTrashPageV2({ cursor })).resolves.toEqual(last);
  const continuation = '/api/v2/trash/?cursor=a%3A%2B%2F%3D%26%3F';
  expect(request.mock.calls.map(([url, init]) => [url, init?.method])).toEqual([
    ['/api/v2/trash/', 'GET'],
    [continuation, 'GET'],
    [continuation, 'GET'],
  ]);
  expect(
    onResponse.mock.calls.map(([{ status, headers }]) => [
      status,
      headers.get('Content-Type'),
      headers.get('Link'),
    ]),
  ).toEqual([
    [200, 'application/json', link],
    [200, 'application/json', null],
  ]);
});

test('traversal rejects duplicate or unsafe IDs, repeated cursors, invalid pages and obsolete reads', async () => {
  for (const second of [
    page(7, null),
    page(8, cursor),
    page(Number.MAX_SAFE_INTEGER + 1, null),
    { results: [{ ...row(8), entry_version: undefined }], next: null },
  ]) {
    request
      .mockResolvedValueOnce(Response.json(page(7, cursor)))
      .mockResolvedValueOnce(Response.json(second));
    await expect(loadTrashV2()).rejects.toThrow();
  }

  request.mockResolvedValueOnce(Response.json(page(7, cursor)));
  await expect(loadTrashV2(() => false)).rejects.toThrow('Obsolete request');
  expect(request).toHaveBeenCalledTimes(9);
});

test('purges freeze all 201 version pairs before submitting three bodyless commands', async () => {
  expectTypeOf<{ ids: number[] }>().not.toExtend<PurgeBodyV2>();
  expectTypeOf<{ id: number }[]>().not.toExtend<Parameters<typeof purgeTrashV2>[0]>();
  const confirmed = Array.from({ length: 201 }, (_, i) => entry(i + 1));
  const onResponse = vi.fn<ResponseObserver>();
  const reads: (() => Promise<string>)[] = [];
  request.mockImplementation(async () => {
    const response = new Response(null, { status: 204 });
    reads.push(vi.spyOn(response, 'text'));
    return response;
  });
  const result = purgeTrashV2(confirmed, undefined, onResponse);
  confirmed[200].entry_version = entry(1).entry_version;
  await expect(result).resolves.toBeUndefined();
  expect(request).toHaveBeenCalledTimes(3);

  for (const [index, [path, init]] of request.mock.calls.entries()) {
    const ids = confirmed.slice(index * 100, (index + 1) * 100).map(({ id }) => id);
    expect(path).toBe('/api/v2/trash/purges/');
    expect(init).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json' } });
    expect(JSON.parse(String(init?.body))).toEqual({
      ids,
      entry_versions: Object.fromEntries(ids.map((id) => [id, entry(id).entry_version])),
    });
  }

  expect(onResponse.mock.calls.map(([{ status }]) => status)).toEqual([204, 204, 204]);

  for (const read of reads) expect(read).not.toHaveBeenCalled();
});

test('rejects invalid proof in a later batch before any deletion', async () => {
  const valid = Array.from({ length: 100 }, (_, i) => entry(i + 1));

  for (const invalid of [
    entry(1),
    entry(0),
    entry(Number.MAX_SAFE_INTEGER + 1),
    { id: 101, entry_version: 'lost' },
  ]) {
    await expect(purgeTrashV2([...valid, invalid])).rejects.toThrow();
  }

  await purgeTrashV2(valid, () => false);
  expect(request).not.toHaveBeenCalled();
});

test('a replaced occurrence or unexpected JSON success stops the remaining batches', async () => {
  const confirmed = Array.from({ length: 101 }, (_, i) => entry(i + 1));
  const problem = {
    type: 'urn:tea-taster:problem:stale-entry',
    title: 'Conflict',
    status: 409,
    detail: 'Trash changed.',
  };
  const headers = { 'Content-Type': 'application/problem+json' };
  request.mockResolvedValueOnce(Response.json(problem, { status: 409, headers }));
  await expect(purgeTrashV2(confirmed)).rejects.toMatchObject({ status: 409 });
  request.mockResolvedValueOnce(Response.json({}));
  await expect(purgeTrashV2(confirmed)).rejects.toBeInstanceOf(ContractError);
  expect(request).toHaveBeenCalledTimes(2);
});
