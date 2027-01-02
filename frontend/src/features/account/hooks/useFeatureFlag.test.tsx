import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import {
  FEATURE_FLAGS,
  LoginControls,
  SessionProvider,
  SignInOptions,
  useFeatureFlag,
  useSession,
} from '@/features/account';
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
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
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

function guestResponse(featureFlags?: Session['feature_flags'], omit: string[] = []) {
  const data: Session = { user: null, csrf: 'sample', feature_flags: featureFlags };
  // Supply actions independently of decisions so neither can enable a provider by itself.
  const controls = offered({ path: '/api/v2/session/', method: 'GET' }, { user: null });
  const actions = Object.entries(controls._actions).filter(([name]) => !omit.includes(name));
  return Response.json(
    { data, ...controls, _actions: Object.fromEntries(actions) },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

function renderGuest() {
  const navigate = vi.fn();
  render(
    <Account>
      <LoginControls className="profile" currentPage="/" onNavigateSettings={navigate} />
      <SignInOptions />
    </Account>,
  );
}

function visibleProviders() {
  return screen
    .queryAllByRole('button', { name: /^Sign in with / })
    .map((button) => button.getAttribute('aria-label')?.replace('Sign in with ', ''));
}

test.each([
  { google: false, facebook: true, github: true, expected: ['Facebook', 'GitHub'] },
  { google: true, facebook: false, github: false, expected: ['Google'] },
  { google: false, facebook: true, github: false, expected: ['Facebook'] },
  { google: false, facebook: false, github: true, expected: ['GitHub'] },
  { google: true, facebook: true, github: true, expected: ['Google', 'Facebook', 'GitHub'] },
])(
  'guest sign-in exposes only enabled providers $expected',
  async ({ google, facebook, github, expected }) => {
    request.mockResolvedValueOnce(
      guestResponse({
        [FEATURE_FLAGS.TEA_TASTER_PROBE]: false,
        [FEATURE_FLAGS.AUTH_GOOGLE]: google,
        [FEATURE_FLAGS.AUTH_FACEBOOK]: facebook,
        [FEATURE_FLAGS.AUTH_GITHUB]: github,
      }),
    );
    renderGuest();
    await screen.findByRole('button', { name: 'Sign in' });
    expect(visibleProviders()).toEqual(expected);
    expect(request).toHaveBeenCalledOnce();
  },
);

test('disabled sign-in hides the header trigger and retry reads the latest offers', async () => {
  const disabled = {
    [FEATURE_FLAGS.TEA_TASTER_PROBE]: false,
    [FEATURE_FLAGS.AUTH_GOOGLE]: false,
    [FEATURE_FLAGS.AUTH_FACEBOOK]: false,
    [FEATURE_FLAGS.AUTH_GITHUB]: false,
  };
  request.mockResolvedValueOnce(guestResponse(disabled));
  renderGuest();
  await screen.findByRole('alert');
  expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
  expect(visibleProviders()).toEqual([]);
  expect(screen.getAllByRole('link')).toHaveLength(4);

  request.mockResolvedValueOnce(
    guestResponse(
      {
        ...disabled,
        [FEATURE_FLAGS.AUTH_FACEBOOK]: true,
        [FEATURE_FLAGS.AUTH_GITHUB]: true,
      },
      ['sign-in-facebook'],
    ),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Retry session' }));
  await screen.findByRole('button', { name: 'Sign in' });
  expect(visibleProviders()).toEqual(['GitHub']);
  expect(screen.queryByRole('alert')).toBeNull();
});

test('legacy sessions preserve offered actions without assuming missing providers', async () => {
  request.mockResolvedValueOnce(guestResponse(undefined, ['sign-in-google']));
  renderGuest();
  await screen.findByRole('button', { name: 'Sign in' });
  expect(visibleProviders()).toEqual(['Facebook', 'GitHub']);
  request.mockResolvedValueOnce(
    guestResponse({ [FEATURE_FLAGS.TEA_TASTER_PROBE]: true }, [
      'sign-in-facebook',
      'sign-in-github',
    ]),
  );
  act(() => {
    window.dispatchEvent(new Event('focus'));
  });
  await waitFor(() => expect(visibleProviders()).toEqual(['Google']));
  request.mockRejectedValueOnce(Error('offline'));
  act(() => {
    window.dispatchEvent(new Event('focus'));
  });
  await screen.findByRole('alert');
  expect(visibleProviders()).toEqual([]);
  expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
});
