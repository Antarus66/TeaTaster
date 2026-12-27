import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { FEATURE_FLAGS, SessionProvider, useFeatureFlag, useSession } from '@/features/account';
import type { Session } from '@/features/account/types/session';
import { resetDiscovery } from '@/shared/http';
import '@/shared/i18n';
import { offered } from '#verification/openapi/cases/controls.mjs';

vi.mock('next/router', () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('@/features/account/components/SignInDialog', () => ({ SignInDialog: () => null }));

const request = vi.fn<typeof fetch>();
const member: Session['user'] = {
  id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
  name: 'Owner',
  image: null,
  premium_styles: false,
  role: 'member',
};

function response(user: Session['user'], enabled?: boolean, styles?: boolean) {
  const data: Session = { user, csrf: 'sample' };

  if (enabled !== undefined) {
    data.feature_flags = {
      [FEATURE_FLAGS.TEA_TASTER_PROBE]: enabled,
      [FEATURE_FLAGS.TASTING_STYLES]: styles,
    };
  }

  const controls = offered({ path: '/api/v2/session/', method: 'GET' }, data);
  return Response.json(
    { data, ...controls },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

const noDrafts = async () => [];

function Account({ children }: { children: ReactNode }) {
  return (
    <SessionProvider beforeLogout={noDrafts} afterLogout={noDrafts}>
      {children}
    </SessionProvider>
  );
}

function useProbe() {
  return {
    ...useSession(),
    enabled: useFeatureFlag(FEATURE_FLAGS.TEA_TASTER_PROBE),
    styles: useFeatureFlag(FEATURE_FLAGS.TASTING_STYLES),
  };
}

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
  vi.stubGlobal(
    'BroadcastChannel',
    class {
      postMessage = vi.fn();
      close = vi.fn();
    },
  );
});

afterEach(() => {
  cleanup();
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('outside the session provider the probe stays off without fetching', () => {
  const { result } = renderHook(useProbe);
  expect(result.current.enabled).toBe(false);
  expect(request).not.toHaveBeenCalled();
});

test('one session read supplies flags and a failed refresh turns them off until recovery', async () => {
  request.mockResolvedValueOnce(response(member, true));
  const { result } = renderHook(useProbe, { wrapper: Account });
  expect(result.current.enabled).toBe(false);
  await waitFor(() => expect(result.current.enabled).toBe(true));
  expect(request).toHaveBeenCalledOnce();
  request.mockRejectedValueOnce(Error('offline'));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.failed).toBe(true));
  expect(result.current.user).toEqual(member);
  expect(result.current.enabled).toBe(false);
  request.mockResolvedValueOnce(response(null, true));
  act(() => {
    window.dispatchEvent(new Event('focus'));
  });
  await waitFor(() => expect(result.current.enabled).toBe(true));
  expect(result.current.user).toBeNull();
  request.mockResolvedValueOnce(response(member));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.user).toEqual(member));
  expect(result.current.enabled).toBe(false);
});

test('logout clears flags before rediscovery and a stale read cannot restore them', async () => {
  const delayed = Promise.withResolvers<Response>();
  const guest = Promise.withResolvers<Response>();
  request
    .mockReturnValueOnce(delayed.promise)
    .mockResolvedValueOnce(response(member, true))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockReturnValueOnce(guest.promise);
  const { result } = renderHook(useProbe, { wrapper: Account });
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.enabled).toBe(true));
  await act(result.current.logout);
  expect(result.current.user).toBeUndefined();
  expect(result.current.enabled).toBe(false);
  await act(async () => guest.resolve(response(null, false)));
  await waitFor(() => expect(result.current.user).toBeNull());
  await act(async () => delayed.resolve(response(member, true)));
  expect(result.current.user).toBeNull();
  expect(result.current.enabled).toBe(false);
});

test('styles require their own positive decision and reset on an older session', async () => {
  request.mockResolvedValueOnce(response(member, false, true));
  const { result } = renderHook(useProbe, { wrapper: Account });
  expect(result.current.styles).toBe(false);
  await waitFor(() => expect(result.current.styles).toBe(true));
  expect(result.current.enabled).toBe(false);
  request.mockResolvedValueOnce(response(member, true));
  act(() => result.current.refresh());
  await waitFor(() => expect(result.current.enabled).toBe(true));
  expect(result.current.styles).toBe(false);
  expect(result.current.user).toEqual(member);
});
