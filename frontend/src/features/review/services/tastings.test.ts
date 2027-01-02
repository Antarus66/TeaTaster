import { afterEach, expect, test, vi } from 'vitest';
import { offered } from '#verification/openapi/cases/controls.mjs';

import { savedTasting } from '@/features/review/models/savedTasting';
import { readReview } from '@/features/review/services/tastings';
import type { DetailResponse } from '@/features/review/types/resources';
import { adapt, projectReview } from '@/shared/models/tasting';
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
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('detail preserves the pinned wheel and dates and retains fallback for unusable trees', async () => {
  const {
    request,
    review: { result: review },
  } = await bookmark();
  expect(request).toHaveBeenLastCalledWith(
    detail,
    expect.objectContaining({ method: 'GET', headers: { Accept: media } }),
  );
  expect(review).toMatchObject({
    ...data,
    rating: null,
    tea: { ...result.tea, producer: '', year: null },
  });
  expect(review).not.toHaveProperty('notes');
  expect(adapt(review.wheel)?.leaves()[0].name).toBe('Rose');
  expect(adapt({ ...review.wheel, root: null })).toBeNull();
});

test('a private revision 4 cannot fall back to a public revision and root', () => {
  const name = 'cloudy-mountains';
  const edition = { key: name, style: name, name: 'Cloudy Mountains', artwork_version: 1 };
  const labels = { color: '', en: 'Rose', ua: 'Троянда', cs: 'Růže' };
  const rose = { ...labels, kind: 'leaf' as const, id: leaf };
  const group = { ...labels, kind: 'category' as const, id: 'group', children: [rose] };
  const family = { ...group, id: 'family', children: [group] };
  const wheel = {
    ...result.wheel,
    revision: 4,
    edition,
    root: { color: 'white', children: [family] },
  };
  function project(source: DetailResponse['wheel']) {
    const saved = savedTasting({ ...result, wheel: source });
    expect(saved.tea.name).toBe(result.tea.name);
    expect(saved.groups).toEqual(result.groups);
    return projectReview(saved, 'en', (key) => key).tree;
  }
  expect(project(wheel)?.leaves()[0].id).toBe(leaf);

  for (const fields of [['id'], ['edition'], ['id', 'edition'], ['id', 'edition', 'published']]) {
    const incomplete = { ...wheel };
    fields.forEach((field) => Reflect.deleteProperty(incomplete, field));
    expect(project(incomplete)).toBeNull();
  }

  for (const changes of [{ id: 0 }, { edition: { ...edition, style: 'classic' } }]) {
    expect(project({ ...wheel, ...changes })).toBeNull();
  }
});

test('correction only serializes metadata, leaving observations and the source group intact', async () => {
  const { request, review } = await bookmark();
  request.mockResolvedValueOnce(
    reply('tastings/{id}/', { ...data, notes: '', rating: null }, '"updated"'),
  );
  const changes = {
    notes: '',
    rating: null,
    started_at: result.started_at,
    tea: result.tea,
    groups: [{ ...result.groups[0], seconds: 20, weight: null }],
  };
  const before = structuredClone(changes);
  await expect(review.correct(changes)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(2);
  const metadata = { notes: '', rating: null, groups: [{ number: 1, seconds: 20, weight: null }] };
  const corrected = await review.correct(metadata);
  expect(request).toHaveBeenCalledTimes(3);
  const [url, options] = request.mock.calls[2];
  expect([url, options?.method]).toEqual([detail, 'PATCH']);
  expect(options?.body).toBe(JSON.stringify(metadata));
  expect(changes).toEqual(before);
  expect(corrected.result).toMatchObject({ notes: '', rating: null, groups: result.groups });
});

test('trash requires a state representation and strong response validator', async () => {
  const { request, review } = await bookmark();
  request
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(reply('tastings/{id}/state/', { state: 'trashed' }));
  await expect(review.trash()).rejects.toThrow();
  await expect(review.trash()).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(4);
  expect(request).toHaveBeenLastCalledWith(
    detail + 'state/',
    expect.objectContaining({ method: 'PATCH', body: '{"state":"trashed"}' }),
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
  const user = {
    id: leaf,
    name: 'Owner',
    membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
    premium_styles: false,
    role: 'member',
    image: null,
  };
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

test('review does not synthesize private reads or writes without discovery', async () => {
  const request = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', request);
  await expect(readReview(7)).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
});
