import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { useGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';
import { manageGrant } from '@/features/sharing/services/grants';
import { navigate, resetDiscovery } from '@/shared/http';
import {
  discovery,
  parentDetail,
  grant,
  hidden,
  shared,
  staleGrant,
} from '@/features/sharing/fixtures/grants';

async function openGrant() {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(discovery())
    .mockResolvedValueOnce(parentDetail())
    .mockResolvedValueOnce(grant(hidden, '"private"'));
  vi.stubGlobal('fetch', request);
  await navigate('v2_session');
  const manage = manageGrant(7);
  const actions = { manage, copy: vi.fn(), busy: false, setBusy: vi.fn() };
  const { result, unmount } = renderHook(() => useGrant(actions));
  await waitFor(() => expect(result.current.grant?.etag).toBe('"private"'));
  act(() => result.current.changeNotes(true));
  return { request, result, unmount };
}

afterEach(() => {
  cleanup();
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('consent uses the issue response tag and stale consent requires an explicit read', async () => {
  const { result, request } = await openGrant();
  request
    .mockResolvedValueOnce(grant(shared, '"issued"'))
    .mockResolvedValueOnce(staleGrant())
    .mockResolvedValueOnce(parentDetail())
    .mockResolvedValueOnce(grant(shared, '"updated"'))
    .mockResolvedValueOnce(grant({ ...shared, include_notes: true }, '"visible"'));
  await act(() => result.current.change('issue'));
  expect(result.current.linkError).toBe(true);
  expect(result.current.grant).toBeUndefined();
  expect(
    request.mock.calls.map(([, options]) => [
      options?.method,
      new Headers(options?.headers).get('If-Match'),
      options?.body,
    ]),
  ).toEqual([
    ['GET', null, undefined],
    ['GET', null, undefined],
    ['GET', null, undefined],
    ['PATCH', '"private"', '{"enabled":true}'],
    ['PATCH', '"issued"', '{"include_notes":true}'],
  ]);
  await act(() => result.current.change('read'));
  expect(result.current.grant).toEqual({ ...shared, etag: '"updated"' });
  expect(result.current.include).toBe(false);
  expect(request).toHaveBeenCalledTimes(7);
  await act(() => result.current.change('consent', true));
  expect(result.current.include).toBe(true);
  expect(request).toHaveBeenLastCalledWith(
    '/api/v2/tastings/7/sharing/',
    expect.objectContaining({
      method: 'PATCH',
      headers: expect.objectContaining({ 'If-Match': '"updated"' }),
      body: '{"include_notes":true}',
    }),
  );
});

test('a late issue cannot opt into sharing notes after the owner leaves', async () => {
  const { request, result, unmount } = await openGrant();
  const delayed = Promise.withResolvers<Response>();
  request.mockReturnValueOnce(delayed.promise);
  const changed = act(() => result.current.change('issue'));
  unmount();
  delayed.resolve(grant(shared, '"issued"'));
  await changed;
  expect(request).toHaveBeenCalledTimes(4);
});
