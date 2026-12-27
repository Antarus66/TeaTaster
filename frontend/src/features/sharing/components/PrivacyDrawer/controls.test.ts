import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  discovery,
  parentDetail,
  grant,
  hidden,
  shared,
  detail,
  target,
  media,
  reply,
  tasting,
  staleGrant,
} from '@/features/sharing/fixtures/grants';

import { useGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';
import { manageGrant } from '@/features/sharing/services/grants';
import { navigate, resetDiscovery } from '@/shared/http';

const request = vi.fn<typeof fetch>();
beforeEach(async () => {
  vi.stubGlobal('fetch', request.mockReset());
  request
    .mockResolvedValueOnce(discovery())
    .mockResolvedValueOnce(parentDetail())
    .mockResolvedValueOnce(grant(hidden, '"private"'));
  await navigate('v2_session');
});

afterEach(() => {
  cleanup();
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
  await act(() => result.current.change('issue'));
  expect(result.current.url).toBe(location.origin + shared.path);
  expect(result.current.include).toBe(true);
  await act(() => result.current.change('revoke'));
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
    .mockResolvedValueOnce(staleGrant())
    .mockResolvedValueOnce(reply('tastings/{id}/', tasting, '"new"'))
    .mockResolvedValueOnce(grant(shared, '"updated"'));
  await act(() => result.current.change('issue'));
  expect(result.current.linkError).toBe(true);
  expect(result.current.grant).toBeUndefined();
  expect(request).toHaveBeenCalledTimes(5);
  await act(() => result.current.change('read'));
  expect(result.current.grant?.etag).toBe('"updated"');
  expect(result.current.include).toBe(false);
  expect(request).toHaveBeenCalledTimes(7);
});

test('another drawer and an unrelated proof cannot authorize a change', async () => {
  const manage = manageGrant(7);
  const opened = await manage('read');
  await expect(manageGrant(8)('issue', opened.etag)).rejects.toThrow();
  await expect(manage('issue', '"other"')).rejects.toThrow();
  await expect(manage('issue', opened.etag)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('a session reset invalidates the displayed grant without a new read', async () => {
  const manage = manageGrant(7);
  const opened = await manage('read');
  resetDiscovery();
  await expect(manage('issue', opened.etag)).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('unexpected consent on issue must not trigger the second action', async () => {
  const result = await open();
  request.mockResolvedValueOnce(grant({ ...shared, include_notes: true }, '"unsafe"'));
  await act(() => result.current.change('issue'));
  expect(result.current.linkError).toBe(true);
  expect(result.current.grant).toBeUndefined();
  expect(request).toHaveBeenCalledTimes(4);
});

test('a combined decision is rejected before sending a fixed action', async () => {
  const manage = manageGrant(7);
  const opened = await manage('read');
  await expect(Reflect.apply(manage, null, ['issue', opened.etag, true])).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('the last opening read wins if responses arrive out of order', async () => {
  const manage = manageGrant(7);
  const opened = await manage('read');
  const delayed = Promise.withResolvers<Response>();
  request
    .mockReturnValueOnce(delayed.promise)
    .mockResolvedValueOnce(reply('tastings/{id}/', tasting, '"new"'))
    .mockResolvedValueOnce(grant(hidden, '"current"'))
    .mockResolvedValueOnce(grant(shared, '"issued"'));
  const first = manage('read');
  const latest = await manage('read');
  delayed.resolve(reply('tastings/{id}/', tasting, '"old"'));
  await expect(first).rejects.toThrow('Outdated tasting');
  expect(latest.etag).not.toBe(opened.etag);
  expect(await manage('issue', latest.etag)).toMatchObject({ etag: '"issued"' });
  expect(request).toHaveBeenCalledTimes(7);
});
