import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { useGrant } from '@/features/sharing/components/PrivacyDrawer/useGrant';
import { manageGrant } from '@/features/sharing/services/grants';

const grant = {
  revision: '6a0ad388-b61a-4508-ae81-a2d1994a73c2',
  path: null,
  include_notes: false,
};
const issued = {
  ...grant,
  path: '/share/sample',
  revision: '799f6cd9-4aea-41c5-8533-426314aa9e93',
};

async function openGrant() {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(Response.json(grant, { headers: { ETag: '"private"' } }));
  vi.stubGlobal('fetch', request);
  const manage = manageGrant(8);
  const actions = { manage, copy: vi.fn(), busy: false, setBusy: vi.fn() };
  const { result, unmount } = renderHook(() => useGrant(actions));
  await waitFor(() => expect(result.current.grant?.etag).toBe('"private"'));
  act(() => result.current.changeNotes(true));
  return { request, result, unmount };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('consent uses the issue response tag and stale consent requires an explicit read', async () => {
  const { result, request } = await openGrant();
  request
    .mockResolvedValueOnce(Response.json(issued, { headers: { ETag: '"issued"' } }))
    .mockResolvedValueOnce(Response.json({ detail: 'Stale' }, { status: 412 }))
    .mockResolvedValueOnce(Response.json(issued, { headers: { ETag: '"updated"' } }));
  await act(() => result.current.change('POST'));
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
    ['POST', '"private"', undefined],
    ['PATCH', '"issued"', '{"include_notes":true}'],
  ]);
  await act(() => result.current.change('GET'));
  expect(result.current.grant).toEqual({ ...issued, etag: '"updated"' });
  expect(result.current.include).toBe(false);
  expect(request).toHaveBeenCalledTimes(4);
});

test('a late issue cannot opt into sharing notes after the owner leaves', async () => {
  const { request, result, unmount } = await openGrant();
  const delayed = Promise.withResolvers<Response>();
  request.mockReturnValueOnce(delayed.promise);
  const changed = act(() => result.current.change('POST'));
  unmount();
  delayed.resolve(Response.json(issued, { headers: { ETag: '"issued"' } }));
  await changed;
  expect(request).toHaveBeenCalledTimes(2);
});
