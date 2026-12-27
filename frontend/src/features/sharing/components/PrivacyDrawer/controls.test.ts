import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { offered } from '#verification/openapi/cases/controls.mjs';

import { useGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';
import { manageGrant } from '@/features/sharing/services/grants';
import { navigate, resetDiscovery } from '@/shared/http';

const request = vi.fn<typeof fetch>();
const media = 'application/vnd.tea-taster+json';
const leaf = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
const user = { id: leaf, name: 'Owner', role: 'member', image: null };
const date = '2026-03-15T13:00:00Z';
const tasting = {
  id: 7,
  tracking: false,
  started_at: date,
  saved_at: date,
  tea: { id: 2, type: 1, type_name: 'Green', name: 'Spring', archived_at: null },
  wheel: {
    id: 1,
    revision: 1,
    published: date,
    root: {
      color: 'white',
      children: [{ kind: 'leaf', id: leaf, en: 'Rose', ua: 'Троянда', color: '' }],
    },
  },
  groups: [{ picks: [leaf] }],
};
const hidden = { enabled: false, include_notes: false, path: null };
const shared = { enabled: true, include_notes: false, path: '/share/sample' };
const detail = '/api/v2/tastings/7/';
const target = detail + 'sharing/';

function reply(path: string, data: object, tag?: string) {
  const controls = offered({ path: '/api/v2/' + path, method: 'GET' }, data);
  return Response.json(
    { data, ...controls },
    {
      headers: { 'Content-Type': media, ...(tag && { ETag: tag }) },
    },
  );
}
const grant = (data: object, tag: string) => reply('tastings/{id}/sharing/', data, tag);

beforeEach(async () => {
  document.documentElement.dataset.teaApi = 'v2';
  vi.stubGlobal('fetch', request.mockReset());
  request
    .mockResolvedValueOnce(reply('session/', { user, csrf: 'session' }))
    .mockResolvedValueOnce(reply('tastings/{id}/', tasting, '"tasting"'))
    .mockResolvedValueOnce(grant(hidden, '"private"'));
  await navigate('v2_session');
});

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.teaApi;
  resetDiscovery();
  vi.unstubAllGlobals();
});

async function open() {
  // The shell recreates its manager on every render.
  const hook = renderHook(() =>
    useGrant({
      manage: manageGrant(7),
      copy: vi.fn(),
      busy: false,
      setBusy: vi.fn(),
    }),
  );
  await waitFor(() => expect(hook.result.current.grant?.etag).toBe('"private"'));
  act(() => hook.result.current.changeNotes(true));
  hook.rerender();
  return hook.result;
}

test('issue, opt-in and revoke use distinct controls and the latest reviewed proof across renders', async () => {
  const result = await open();
  request
    .mockResolvedValueOnce(grant(shared, '"issued"'))
    .mockResolvedValueOnce(grant({ ...shared, include_notes: true }, '"visible"'))
    .mockResolvedValueOnce(grant(hidden, '"revoked"'));
  await act(() => result.current.change('POST'));
  expect(result.current.url).toBe(location.origin + shared.path);
  expect(result.current.include).toBe(true);
  await act(() => result.current.change('DELETE'));
  expect(result.current.grant).toMatchObject({
    path: null,
    etag: '"revoked"',
    include_notes: false,
  });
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
    [target, 'GET', undefined, null, null],
    [target, 'PATCH', '{"enabled":true}', '"private"', 'session'],
    [target, 'PATCH', '{"include_notes":true}', '"issued"', 'session'],
    [target, 'PATCH', '{"enabled":false}', '"visible"', 'session'],
  ]);
});

test('stale consent clears the decision until explicit retry and never replays the write', async () => {
  const result = await open();
  request
    .mockResolvedValueOnce(grant(shared, '"issued"'))
    .mockResolvedValueOnce(
      Response.json(
        {
          status: 412,
          type: 'urn:tea-taster:problem:precondition-failed',
          title: 'Precondition failed',
          detail: 'Refresh the current version',
        },
        { status: 412, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    )
    .mockResolvedValueOnce(reply('tastings/{id}/', tasting, '"new"'))
    .mockResolvedValueOnce(grant(shared, '"updated"'));
  await act(() => result.current.change('POST'));
  expect(result.current.linkError).toBe(true);
  expect(result.current.grant).toBeUndefined();
  expect(request).toHaveBeenCalledTimes(5);
  await act(() => result.current.change('GET'));
  expect(result.current.grant?.etag).toBe('"updated"');
  expect(result.current.include).toBe(false);
  expect(request).toHaveBeenCalledTimes(7);
});

test('another drawer and an unrelated proof cannot authorize a change', async () => {
  const manage = manageGrant(7);
  const opened = await manage('GET');
  await expect(manageGrant(8)('POST', opened.etag)).rejects.toThrow();
  await expect(manage('POST', '"other"')).rejects.toThrow();
  await expect(manage('POST', opened.etag)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('a session reset invalidates the displayed grant without a new read', async () => {
  const manage = manageGrant(7);
  const opened = await manage('GET');
  resetDiscovery();
  await expect(manage('POST', opened.etag)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('unexpected consent on issue must not trigger the second action', async () => {
  const result = await open();
  request.mockResolvedValueOnce(grant({ ...shared, include_notes: true }, '"unsafe"'));
  await act(() => result.current.change('POST'));
  expect(result.current.linkError).toBe(true);
  expect(result.current.grant).toBeUndefined();
  expect(request).toHaveBeenCalledTimes(4);
});

test('a combined decision is rejected before sending a fixed action', async () => {
  const manage = manageGrant(7);
  const opened = await manage('GET');
  await expect(Reflect.apply(manage, null, ['POST', opened.etag, true])).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('the last opening read wins if responses arrive out of order', async () => {
  const manage = manageGrant(7);
  const opened = await manage('GET');
  const delayed = Promise.withResolvers<Response>();
  request
    .mockReturnValueOnce(delayed.promise)
    .mockResolvedValueOnce(reply('tastings/{id}/', tasting, '"new"'))
    .mockResolvedValueOnce(grant(hidden, '"current"'))
    .mockResolvedValueOnce(grant(shared, '"issued"'));
  const first = manage('GET');
  const latest = await manage('GET');
  delayed.resolve(reply('tastings/{id}/', tasting, '"old"'));
  await expect(first).rejects.toThrow('Outdated tasting');
  expect(latest.etag).not.toBe(opened.etag);
  expect(await manage('POST', latest.etag)).toMatchObject({ etag: '"issued"' });
  expect(request).toHaveBeenCalledTimes(7);
});
