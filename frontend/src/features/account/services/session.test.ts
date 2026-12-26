import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { useLogout } from '@/features/account/hooks/useLogout';
import { useSessionState } from '@/features/account/hooks/useSessionState';
import { readSession } from '@/features/account/services/session';
import type { Session } from '@/features/account/types/session';
import { ContractError } from '@/shared/http/validation/dispatch';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/router', () => ({ useRouter: () => ({ replace }) }));

const request = vi.fn<typeof fetch>();
const post = vi.fn();
const close = vi.fn();
const user = {
  id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
  name: 'Owner',
  image: null,
  role: 'member',
} as const;
const session: Session = { user, csrf: 'sample' };
const guest: Session = { user: null, csrf: 'sample' };

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', request.mockReset());
  vi.stubGlobal(
    'BroadcastChannel',
    class {
      postMessage = post;
      close = close;
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('session accepts an explicit guest, member and admin through the shared client', async () => {
  for (const data of [guest, session, { ...session, user: { ...user, role: 'admin' } }]) {
    request.mockResolvedValueOnce(Response.json(data));
    await expect(readSession()).resolves.toEqual(data);
  }

  expect(request).toHaveBeenCalledWith(
    '/api/v1/session/',
    expect.objectContaining({ method: 'GET' }),
  );
});

test('session requires both fields and a valid account independently of nullability', async () => {
  for (const data of [
    { user: null },
    { csrf: 'sample' },
    { ...session, user: { ...user, role: 'unknown' } },
  ]) {
    request.mockResolvedValueOnce(Response.json(data));
    await expect(readSession()).rejects.toBeInstanceOf(ContractError);
  }

  request.mockResolvedValueOnce(Response.json({ detail: 'Unavailable' }, { status: 503 }));
  await expect(readSession()).rejects.toMatchObject({ status: 503 });
});

test('a missing identity hides the previous owner until a fresh session succeeds', async () => {
  request.mockResolvedValueOnce(Response.json(session));
  const show = vi.fn();
  const { result } = renderHook(() => useSessionState(show));
  await waitFor(() => expect(result.current.session).toEqual(session));
  request.mockResolvedValueOnce(Response.json({ detail: 'Unavailable' }, { status: 503 }));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(result.current.session).toBeUndefined();
  request.mockResolvedValueOnce(Response.json(guest));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.session).toEqual(guest));
  expect(result.current.failed).toBe(false);
});

test('a guest keeps the retry context on a temporarily unavailable session', async () => {
  request.mockResolvedValueOnce(Response.json(guest));
  const show = vi.fn();
  const { result } = renderHook(() => useSessionState(show));
  await waitFor(() => expect(result.current.session).toEqual(guest));
  request.mockResolvedValueOnce(Response.json({ detail: 'Unavailable' }, { status: 503 }));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(result.current.session).toEqual(guest);
});

test('an older refresh cannot replace a newer session and unmount closes the listener', async () => {
  const delayed = Promise.withResolvers<Response>();
  request.mockReturnValueOnce(delayed.promise).mockResolvedValueOnce(Response.json(session));
  const show = vi.fn();
  const { result, unmount } = renderHook(() => useSessionState(show));

  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.session).toEqual(session));
  await act(async () => delayed.resolve(Response.json(guest)));
  expect(result.current.session).toEqual(session);
  request.mockRejectedValueOnce(Error('offline'));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.failed).toBe(true));
  unmount();
  window.dispatchEvent(new Event('focus'));
  expect(request).toHaveBeenCalledTimes(3);
  expect(close).toHaveBeenCalledOnce();
});

test('logout posts an empty selector, cleans up the same owner after 204 and refreshes', async () => {
  const beforeLogout = vi.fn().mockResolvedValue(['draft']);
  const afterLogout = vi.fn().mockResolvedValue([]);
  const state = { session, failed: false, invalidate: vi.fn(), refresh: vi.fn() };
  const { result } = renderHook(() => useLogout(state, { beforeLogout, afterLogout }));
  request.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await act(result.current.logout);
  expect(request).toHaveBeenCalledWith(
    '/api/v1/logout/',
    expect.objectContaining({ method: 'POST', body: '{}' }),
  );
  expect(beforeLogout).toHaveBeenCalledWith(user.id);
  expect(afterLogout).toHaveBeenCalledWith(user.id, ['draft']);
  expect(state.invalidate).toHaveBeenCalledOnce();
  expect(post).toHaveBeenCalledWith('logout');
  expect(replace).toHaveBeenCalledWith('/');
  expect(state.refresh).toHaveBeenCalledOnce();
});

test('failed logout refreshes without removing pending data', async () => {
  const beforeLogout = vi.fn().mockResolvedValue(['draft']);
  const afterLogout = vi.fn();
  const state = { session, failed: false, invalidate: vi.fn(), refresh: vi.fn() };
  const { result } = renderHook(() => useLogout(state, { beforeLogout, afterLogout }));
  request.mockRejectedValueOnce(Error('offline'));
  await act(result.current.logout);
  expect(afterLogout).not.toHaveBeenCalled();
  expect(state.invalidate).not.toHaveBeenCalled();
  expect(state.refresh).toHaveBeenCalledOnce();
});
