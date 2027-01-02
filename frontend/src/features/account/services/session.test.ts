import { offered } from '#verification/openapi/cases/controls.mjs';
import { resetDiscovery } from '@/shared/http';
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
  membership: {
    key: 'free',
    name: 'Free',
    benefits: [] as string[],
    ends_at: null,
    fallback: null,
  },
  premium_styles: false,
  role: 'member',
} as const;
const session: Session = { user, csrf: 'sample' };
const guest: Session = { user: null, csrf: 'sample' };

function response(data: object) {
  const controls = offered({ path: '/api/v2/session/', method: 'GET' }, data);
  return Response.json(
    { data, ...controls },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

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
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('session accepts an explicit guest, member and admin through the shared client', async () => {
  for (const data of [
    guest,
    session,
    {
      ...session,
      user: {
        ...user,
        membership: {
          key: 'lover',
          name: 'Tea Lover',
          benefits: ['premium_wheels'],
          ends_at: null,
          fallback: null,
        },
        premium_styles: true,
      },
    },
    { ...session, user: { ...user, role: 'admin' } },
  ]) {
    request.mockResolvedValueOnce(response(data));
    await expect(readSession()).resolves.toEqual(data);
  }

  expect(request).toHaveBeenCalledWith(
    '/api/v2/session/',
    expect.objectContaining({ method: 'GET' }),
  );
});

test('session requires both fields and a valid account independently of nullability', async () => {
  for (const data of [
    { user: null },
    { csrf: 'sample' },
    { ...session, user: { ...user, role: 'unknown' } },
    ...[undefined, null, 'true'].map((premium_styles) => ({
      ...session,
      user: { ...user, premium_styles },
    })),
  ]) {
    request.mockResolvedValueOnce(response(data));
    await expect(readSession()).rejects.toBeInstanceOf(ContractError);
  }

  request.mockResolvedValueOnce(Response.json({ detail: 'Unavailable' }, { status: 503 }));
  await expect(readSession()).rejects.toMatchObject({ status: 503 });
});

test('a missing identity hides the previous owner until a fresh session succeeds', async () => {
  request.mockResolvedValueOnce(response(session));
  const show = vi.fn();
  const { result } = renderHook(() => useSessionState(show));
  await waitFor(() => expect(result.current.session).toEqual(session));
  request.mockResolvedValueOnce(Response.json({ detail: 'Unavailable' }, { status: 503 }));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(result.current.session).toBeUndefined();
  request.mockResolvedValueOnce(response(guest));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.session).toEqual(guest));
  expect(result.current.failed).toBe(false);
});

test('a guest keeps the retry context on a temporarily unavailable session', async () => {
  request.mockResolvedValueOnce(response(guest));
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
  request.mockReturnValueOnce(delayed.promise).mockResolvedValueOnce(response(session));
  const show = vi.fn();
  const { result, unmount } = renderHook(() => useSessionState(show));

  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.session).toEqual(session));
  await act(async () => delayed.resolve(response(guest)));
  expect(result.current.session).toEqual(session);
  request.mockRejectedValueOnce(Error('offline'));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.failed).toBe(true));
  unmount();
  window.dispatchEvent(new Event('focus'));
  expect(request).toHaveBeenCalledTimes(3);
  expect(close).toHaveBeenCalledOnce();
});

test('logout follows the bodyless DELETE control, cleans up the same owner after 204 and refreshes', async () => {
  const beforeLogout = vi.fn().mockResolvedValue(['draft']);
  const afterLogout = vi.fn().mockResolvedValue([]);
  request.mockResolvedValueOnce(response(session));
  const state = {
    session: await readSession(),
    failed: false,
    invalidate: vi.fn(),
    refresh: vi.fn(),
  };
  const { result } = renderHook(() => useLogout(state, { beforeLogout, afterLogout }));
  request.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await act(result.current.logout);
  expect(request).toHaveBeenCalledWith(
    '/api/v2/session/',
    expect.objectContaining({ method: 'DELETE', body: undefined }),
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
  request.mockResolvedValueOnce(response(session));
  const state = {
    session: await readSession(),
    failed: false,
    invalidate: vi.fn(),
    refresh: vi.fn(),
  };
  const { result } = renderHook(() => useLogout(state, { beforeLogout, afterLogout }));
  request.mockRejectedValueOnce(Error('offline'));
  await act(result.current.logout);
  expect(afterLogout).not.toHaveBeenCalled();
  expect(state.invalidate).not.toHaveBeenCalled();
  expect(state.refresh).toHaveBeenCalledOnce();
});
