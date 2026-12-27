import { afterEach, expect, test, vi } from 'vitest';
import { offered } from '#verification/openapi/cases/controls.mjs';

import { savedTasting } from '@/features/review/models/savedTasting';
import {
  correctTasting,
  readReview,
  readTasting,
  trashTasting,
} from '@/features/review/services/tastings';
import type { DetailResponse } from '@/features/review/types/api';
import { adapt } from '@/shared/models/tasting';
import { navigate, resetDiscovery } from '@/shared/http';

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
    root: {
      color: 'white',
      children: [{ kind: 'leaf', id: leaf, en: 'Rose', ua: 'Троянда', color: '' }],
    },
  },
  groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 3 }, seconds: 15 }],
};

afterEach(() => {
  delete document.documentElement.dataset.teaApi;
  resetDiscovery();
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
  expect(adapt({ ...review.wheel, root: null })).toBeNull();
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
    expect.objectContaining({ method: 'POST', body: undefined }),
  );
});

const media = 'application/vnd.tea-taster+json';
const detail = '/api/v2/tastings/7/';
const data = { ...result, id: 7 };

function reply(path: string, value: object, tag?: string) {
  const controls = offered({ path: '/api/v2/' + path, method: 'GET' }, value);
  return Response.json(
    { data: value, ...controls },
    {
      headers: { 'Content-Type': media, ...(tag && { ETag: tag }) },
    },
  );
}

async function bookmark() {
  document.documentElement.dataset.teaApi = 'v2';
  const user = { id: leaf, name: 'Owner', role: 'member', image: null };
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(reply('session/', { user, csrf: 'session' }))
    .mockResolvedValueOnce(reply('tastings/{id}/', data, '"original"'));
  vi.stubGlobal('fetch', request);
  await navigate('v2_session');
  return { request, review: await readReview(7) };
}

test('a bookmark uses the owner template, each correction refreshes the detail and trash uses the state proof', async () => {
  const { request, review } = await bookmark();
  request
    .mockResolvedValueOnce(reply('tastings/{id}/', { ...data, notes: 'Rose' }, '"first"'))
    .mockResolvedValueOnce(reply('tastings/{id}/', { ...data, rating: 4 }, '"second"'))
    .mockResolvedValueOnce(reply('tastings/{id}/state/', { state: 'trashed' }, '"moved"'));
  expect(review.result).toEqual(savedTasting(data));
  const corrected = await review.correct({ notes: 'Rose' });
  expect(corrected.result.notes).toBe('Rose');
  const rated = await corrected.correct({ rating: 4 });
  await rated.trash();
  expect(
    request.mock.calls.map(([url, options]) => {
      const headers = new Headers(options?.headers);
      expect(headers.get('accept')).toBe(media);
      return [
        url,
        options?.method,
        options?.body,
        headers.get('if-match'),
        headers.get('x-csrftoken'),
      ];
    }),
  ).toEqual([
    ['/api/v2/session/', 'GET', undefined, null, null],
    [detail, 'GET', undefined, null, null],
    [detail, 'PATCH', '{"notes":"Rose"}', '"original"', 'session'],
    [detail, 'PATCH', '{"rating":4}', '"first"', 'session'],
    [detail + 'state/', 'PATCH', '{"state":"trashed"}', '"reviewed-target"', 'session'],
  ]);
});

test('a stale observation never retries, refreshes the proof or switches to v1', async () => {
  const { request, review } = await bookmark();
  await expect(review.correct({ groups: data.groups })).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(2);
  const problem = {
    status: 412,
    type: 'urn:tea-taster:problem:precondition-failed',
    title: 'Precondition failed',
    detail: 'Refresh the current version',
  };
  request.mockResolvedValueOnce(
    Response.json(problem, {
      status: 412,
      headers: { 'Content-Type': 'application/problem+json' },
    }),
  );
  await expect(review.correct({ notes: 'New' })).rejects.toMatchObject({ status: 412, problem });
  resetDiscovery();
  await expect(review.trash()).rejects.toThrow();
  await expect(review.correct({ rating: null })).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('an unchanged active state must not navigate away from the review', async () => {
  const { request, review } = await bookmark();
  request.mockResolvedValueOnce(reply('tastings/{id}/state/', { state: 'active' }, '"active"'));
  await expect(review.trash()).rejects.toThrow('Unexpected tasting state');
  expect(request).toHaveBeenCalledTimes(3);
});

test('the legacy selection still reads, corrects and trashes through v1', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json(result))
    .mockResolvedValueOnce(Response.json({ ...result, notes: 'v1' }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', request);
  const updated = await (await readReview(8)).correct({ notes: 'v1' });
  expect(updated.result.notes).toBe('v1');
  await updated.trash();
  expect(request.mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
    ['/api/v1/tastings/8/', 'GET'],
    ['/api/v1/tastings/8/', 'PATCH'],
    ['/api/v1/tastings/8/trash/', 'POST'],
  ]);
});
