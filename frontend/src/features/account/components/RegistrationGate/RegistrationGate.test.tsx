import { offered } from '#verification/openapi/cases/controls.mjs';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { resetDiscovery } from '@/shared/http';
import { notice } from '@/shared/models/notices';
import { RegistrationGate } from '@/features/account/components/RegistrationGate/RegistrationGate';
import { TermsReviewProvider } from '@/features/account/components/TermsReviewProvider';
import { RegistrationContext } from '@/features/account/hooks/contexts/registrationContext';
import { useTermsReview } from '@/features/account/hooks/contexts/termsReviewContext';
import { SessionContext } from '@/features/account/hooks/useSession';
import { useSessionState } from '@/features/account/hooks/useSessionState';
import { readSession, termsSource } from '@/features/account/services/session';

afterEach(() => {
  cleanup();
  localStorage.removeItem('tea.drafts');
  resetDiscovery();
  vi.unstubAllGlobals();
});

function memberSession(id = '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441') {
  const user = {
    id,
    name: 'Owner',
    image: null,
    membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
    premium_styles: false,
    role: 'member',
  };
  const data = { user, csrf: 'sample' };
  const controls = offered({ path: '/api/v2/session/', method: 'GET' }, data);
  return Response.json(
    { data, ...controls },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

test('a member can access account rights before the background terms request resolves', async () => {
  const pending = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockReturnValueOnce(pending.promise);
  vi.stubGlobal('fetch', request);
  const source = termsSource(await readSession());
  expect(source).toBeDefined();
  render(
    <RegistrationContext.Provider value={source}>
      <TermsReviewProvider>
        <RegistrationGate accountPage>
          Account access
          <Decision />
        </RegistrationGate>
      </TermsReviewProvider>
    </RegistrationContext.Provider>,
  );
  expect(screen.getByText('Account access')).toBeTruthy();
  expect(screen.getByText('waiting')).toBeTruthy();
  await act(async () => pending.resolve(memberReview('required')));
  expect(await screen.findByText('required')).toBeTruthy();
  expect(screen.getByText('Account access')).toBeTruthy();
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual(['GET', 'GET']);
});

function pendingSession(csrf: string) {
  const data = { user: null, csrf };
  const path = '/api/v2/session/';
  const { _links } = offered({ path, method: 'GET' }, data);
  return Response.json(
    {
      data,
      _links: { ..._links, terms: { href: '/api/v2/account/terms/' } },
      _actions: {
        'sign-out': {
          href: path,
          input: 'sign-out',
          type: 'none',
          method: 'DELETE',
          requires: ['csrf'],
          values: {},
        },
      },
    },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

function pendingReview(change: { version?: string; digest?: string } = {}) {
  const path = '/api/v2/account/terms/';
  const entry = notice('terms', 'en');

  if (!entry) throw Error('Expected the current English terms');

  const { kind, locale, language } = entry;
  const { version = entry.version, digest = entry.digest } = change;
  const data = {
    state: 'registration',
    version,
    receipt: null,
    documents: [
      { kind, locale, version, language, digest, path: '/terms?lang=en&version=' + version },
    ],
  };
  return Response.json(
    { data, ...offered({ path, method: 'GET' }, data) },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

const show = vi.fn();

function Decision() {
  const { state, reopen } = useTermsReview();
  return <button onClick={reopen}>{state}</button>;
}

function PendingGate({
  page,
  onReturn,
}: { page?: 'account' | 'settings'; onReturn?: () => void } = {}) {
  const { session, failed, checking, refresh } = useSessionState(show);
  const context = { user: session?.user, failed, checking, refresh, login: show, logout: show };
  return (
    <SessionContext.Provider value={context}>
      <RegistrationContext.Provider value={session && termsSource(session)}>
        <TermsReviewProvider>
          <RegistrationGate
            accountPage={page === 'account'}
            settingsPage={page === 'settings'}
            onReturn={onReturn}
          >
            Guest draft
            <Decision />
          </RegistrationGate>
        </TermsReviewProvider>
      </RegistrationContext.Provider>
    </SessionContext.Provider>
  );
}

test('focus hides pending decisions until the replacement registration has a fresh unchecked review', async () => {
  const second = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(pendingSession('first'))
    .mockResolvedValueOnce(pendingReview())
    .mockReturnValueOnce(second.promise)
    .mockResolvedValueOnce(pendingReview());
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  fireEvent.click(await screen.findByRole('checkbox'));
  const create = { name: 'Create account' };
  const cancel = { name: 'Cancel' };
  expect(screen.getByRole('button', create).hasAttribute('disabled')).toBe(false);
  fireEvent.focus(window);
  expect(screen.queryByRole('button', create)).toBeNull();
  expect(screen.queryByRole('button', cancel)).toBeNull();
  expect(screen.queryByText('Guest draft')).toBeNull();
  await act(async () => second.resolve(pendingSession('second')));
  expect(await screen.findByRole('checkbox', { checked: false })).toBeTruthy();
  expect(screen.getByRole('button', create).hasAttribute('disabled')).toBe(true);
  expect(screen.getByRole('button', cancel).hasAttribute('disabled')).toBe(false);
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual([
    'GET',
    'GET',
    'GET',
    'GET',
  ]);
});

function conflictResponse() {
  return Response.json(
    {
      type: 'urn:tea-taster:problem:draft-conflict',
      status: 409,
      title: 'Conflict',
      detail: 'Changed',
    },
    { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

test.each(['unknown version', 'changed digest'])(
  'after a 409 with %s only an explicit Retry reloads the same page and leaves the draft untouched',
  async (change) => {
    const reload = vi.fn();
    const url = '/new-degustation?draft=guest';
    vi.stubGlobal('location', { href: url, search: '?draft=guest', reload });
    const draft = JSON.stringify({ slots: { guest: [{ id: 'guest', picks: { lemon: 1 } }] } });
    localStorage.setItem('tea.drafts', draft);
    const incompatible =
      change === 'unknown version' ? { version: '999.0.0' } : { digest: '0'.repeat(64) };
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(pendingSession('original'))
      .mockResolvedValueOnce(pendingReview())
      .mockResolvedValueOnce(conflictResponse())
      .mockResolvedValueOnce(pendingReview(incompatible));
    vi.stubGlobal('fetch', request);
    const card = render(<PendingGate />);
    fireEvent.click(await screen.findByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    const retry = await screen.findByRole('button', { name: 'Retry' });
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Create account' })).toBeNull();
    expect(reload).not.toHaveBeenCalled();
    fireEvent.click(retry);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
    expect(location.href).toBe(url);
    expect(localStorage.getItem('tea.drafts')).toBe(draft);
    expect(request.mock.calls.map(([, options]) => options?.method)).toEqual([
      'GET',
      'GET',
      'POST',
      'GET',
    ]);

    card.unmount();
    resetDiscovery();
    request.mockResolvedValueOnce(pendingSession('current')).mockResolvedValueOnce(pendingReview());
    render(<PendingGate />);
    expect(await screen.findByRole('checkbox', { checked: false })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create account' }).hasAttribute('disabled')).toBe(
      true,
    );
    expect(request.mock.calls.filter(([, options]) => options?.method === 'POST')).toHaveLength(1);
    expect(reload).toHaveBeenCalledTimes(1);
  },
);

test('a transient review failure retries discovery without reloading the application', async () => {
  const reload = vi.fn();
  vi.stubGlobal('location', { search: '', reload });
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(pendingSession('first'))
    .mockRejectedValueOnce(Error('offline'))
    .mockResolvedValueOnce(pendingSession('second'))
    .mockResolvedValueOnce(pendingReview());
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('checkbox', { checked: false })).toBeTruthy();
  expect(reload).not.toHaveBeenCalled();
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual([
    'GET',
    'GET',
    'GET',
    'GET',
  ]);
});

function memberReview(state: 'current' | 'required', version = '1.0.0', method = 'GET') {
  const path = '/api/v2/account/terms/';
  const entry = notice('terms', 'en', version);

  if (!entry) throw Error('Missing fixture terms');

  const { kind, locale, language, digest } = entry;
  const terms = { kind, locale, version, digest };
  const receipt = { ...terms, accepted_at: '2026-12-27T09:00:00Z' };
  const data = {
    state,
    version,
    receipt: state === 'required' ? null : receipt,
    documents: [{ ...terms, language, path: entry.path }],
  };
  return Response.json(
    { data, ...offered({ path, method }, data) },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

test('no offered review keeps the normal path without discovery or a write', () => {
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  render(
    <TermsReviewProvider>
      <RegistrationGate>
        <Decision />
      </RegistrationGate>
    </TermsReviewProvider>,
  );
  expect(screen.getByText('current')).toBeTruthy();
  expect(request).not.toHaveBeenCalled();
});

test('deferred renewal survives navigation and refresh only for this account and release', async () => {
  const state = 'required';
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview(state))
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview(state))
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview(state, '1.0.2'))
    .mockResolvedValueOnce(memberSession('19271f93-daa5-4029-a44f-20e991d158c3'))
    .mockResolvedValueOnce(memberReview(state, '1.0.2'));
  vi.stubGlobal('fetch', request);
  const gate = render(<PendingGate />);
  const button = { name: 'Continue without accepting' };
  fireEvent.click(await screen.findByRole('button', button));
  expect(screen.queryByText('Review terms')).toBeNull();
  const work = screen.getByText(state);
  fireEvent.focus(window);
  expect(await screen.findByText(state)).toBe(work);
  gate.rerender(<PendingGate page="settings" />);
  gate.rerender(<PendingGate page="account" />);
  gate.rerender(<PendingGate />);
  expect(screen.getByText(state)).toBeTruthy();
  fireEvent.focus(window);
  fireEvent.click(await screen.findByRole('button', button));
  fireEvent.focus(window);
  expect(await screen.findByRole('button', button)).toBeTruthy();
  expect(request.mock.calls.every(([, options]) => options?.method === 'GET')).toBe(true);
});

test('only an explicit account review returns to the draft after deferral', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required'));
  vi.stubGlobal('fetch', request);
  const back = vi.fn();
  const gate = render(<PendingGate page="account" onReturn={back} />);
  fireEvent.click(await screen.findByText('required'));
  expect(screen.getByRole('checkbox')).toBeTruthy();
  gate.rerender(<PendingGate page="settings" onReturn={back} />);
  gate.rerender(<PendingGate page="account" onReturn={back} />);
  expect(back).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('required'));
  fireEvent.click(screen.getByText('Continue without accepting'));
  expect(back).toHaveBeenCalledTimes(1);
  gate.rerender(<PendingGate onReturn={back} />);
  fireEvent.click(screen.getByText('required'));
  fireEvent.click(screen.getByText('Continue without accepting'));
  expect(back).toHaveBeenCalledTimes(1);
  expect(request).toHaveBeenCalledTimes(2);
});

test('a failed refresh after current can reopen recovery and retry without writing', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('current'))
    .mockRejectedValueOnce(Error('offline'))
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('current'));
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  await screen.findByText('current');
  fireEvent.focus(window);
  fireEvent.click(await screen.findByText('unavailable'));
  fireEvent.click(screen.getByText('Retry'));
  expect(await screen.findByText('current')).toBeTruthy();
  expect(request.mock.calls.every(([, options]) => options?.method === 'GET')).toBe(true);
});

test('a late review cannot replace the current decision after focus refresh', async () => {
  const stale = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockReturnValueOnce(stale.promise)
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('current'));
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  // The waiting state can render before the first terms request starts.
  await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  expect(screen.getByText('waiting')).toBeTruthy();
  fireEvent.focus(window);
  await screen.findByText('current');
  expect(request).toHaveBeenCalledTimes(4);
  await act(async () => stale.resolve(memberReview('required')));
  expect(screen.getByText('current')).toBeTruthy();
  expect(screen.queryByRole('checkbox')).toBeNull();
});

test('pending registration permits browser settings without unlocking Account', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(pendingSession('first'))
    .mockResolvedValueOnce(pendingReview());
  vi.stubGlobal('fetch', request);
  const gate = render(<PendingGate page="account" />);
  expect(await screen.findByRole('checkbox')).toBeTruthy();
  gate.rerender(<PendingGate page="settings" />);
  expect(screen.getByText('Guest draft')).toBeTruthy();
  gate.rerender(<PendingGate page="account" />);
  expect(screen.getByRole('checkbox', { checked: false })).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(2);
});

test('non-blocking member discovery failure can be reopened and retried before a decision', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockRejectedValueOnce(Error('offline'))
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required'));
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  await screen.findByRole('button', { name: 'Retry' });
  expect(screen.getByText('Guest draft')).toBeTruthy();
  fireEvent.click(screen.getByText('unavailable'));
  expect(screen.queryByRole('checkbox')).toBeNull();
  fireEvent.click(screen.getByText('Retry'));
  expect(await screen.findByRole('checkbox', { checked: false })).toBeTruthy();
  expect(request.mock.calls.every(([, options]) => options?.method === 'GET')).toBe(true);
});

test('a pending decision stays locked across a visit to Settings', async () => {
  const confirmation = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required'))
    .mockReturnValueOnce(confirmation.promise)
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('current'));
  vi.stubGlobal('fetch', request);
  const gate = render(<PendingGate />);
  fireEvent.click(await screen.findByRole('checkbox'));
  const accept = { name: 'Accept terms' };
  fireEvent.click(screen.getByRole('button', accept));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  gate.rerender(<PendingGate page="settings" />);
  expect(screen.getByText('Guest draft')).toBeTruthy();
  gate.rerender(<PendingGate />);
  expect(screen.getByRole('checkbox').hasAttribute('disabled')).toBe(true);
  expect(screen.getByRole('button', accept).hasAttribute('disabled')).toBe(true);
  await act(async () => confirmation.resolve(memberReview('current', '1.0.0', 'POST')));
  expect(await screen.findByText('current')).toBeTruthy();
  expect(request.mock.calls.filter(([, options]) => options?.method === 'POST')).toHaveLength(1);
});

test('focus waits for the pending decision and then reads the new session’s review', async () => {
  const confirmation = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required'))
    .mockReturnValueOnce(confirmation.promise)
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required', '1.0.2'));
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  fireEvent.click(await screen.findByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Accept terms' }));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  fireEvent.focus(window);
  expect(await screen.findByText('waiting')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(4);
  expect(screen.queryByRole('checkbox')).toBeNull();
  await act(async () => confirmation.resolve(memberReview('current', '1.0.0', 'POST')));
  expect(await screen.findByRole('checkbox', { checked: false })).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(5);
});

test('cancelling registration stays locked while visiting Settings', async () => {
  const cancellation = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(pendingSession('original'))
    .mockResolvedValueOnce(pendingReview())
    .mockReturnValueOnce(cancellation.promise)
    .mockResolvedValueOnce(pendingSession('replacement'))
    .mockResolvedValueOnce(pendingReview());
  vi.stubGlobal('fetch', request);
  const gate = render(<PendingGate />);
  const cancel = { name: 'Cancel' };
  fireEvent.click(await screen.findByRole('button', cancel));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  gate.rerender(<PendingGate page="settings" />);
  gate.rerender(<PendingGate />);
  expect(screen.getByRole('button', cancel).hasAttribute('disabled')).toBe(true);
  await act(async () => cancellation.reject(Error('offline')));
  await waitFor(() =>
    expect(screen.getByRole('button', cancel).hasAttribute('disabled')).toBe(false),
  );
  expect(screen.getByRole('checkbox', { checked: false })).toBeTruthy();
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual([
    'GET',
    'GET',
    'DELETE',
    'GET',
    'GET',
  ]);
});

test('a failed 409 refresh cannot restore the rejected agreement after deferring', async () => {
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required'))
    .mockResolvedValueOnce(conflictResponse())
    .mockRejectedValueOnce(Error('offline'))
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required', '1.0.2'));
  vi.stubGlobal('fetch', request);
  const gate = render(<PendingGate />);
  fireEvent.click(await screen.findByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Accept terms' }));
  await screen.findByRole('button', { name: 'Retry' });
  fireEvent.click(screen.getByRole('button', { name: 'Continue without accepting' }));
  gate.rerender(<PendingGate page="account" />);
  fireEvent.click(screen.getByText('unavailable'));
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Accept terms' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('checkbox', { checked: false })).toBeTruthy();
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual([
    'GET',
    'GET',
    'POST',
    'GET',
    'GET',
    'GET',
  ]);
});

test('return from Account waits for confirmation and never replays the triggering action', async () => {
  const confirmation = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('required'))
    .mockReturnValueOnce(confirmation.promise)
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberReview('current'));
  vi.stubGlobal('fetch', request);
  const back = vi.fn();
  render(<PendingGate page="account" onReturn={back} />);
  fireEvent.click(await screen.findByText('required'));
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: 'Accept terms' }));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  expect(back).not.toHaveBeenCalled();
  await act(async () => confirmation.resolve(memberReview('current', '1.0.0', 'POST')));
  expect(await screen.findByText('current')).toBeTruthy();
  expect(back).toHaveBeenCalledTimes(1);
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual([
    'GET',
    'GET',
    'POST',
    'GET',
    'GET',
  ]);
});

function memberNotice() {
  const previous = notice('terms', 'en', '1.0.0');
  const current = notice('terms', 'en');

  if (!previous || !current) throw Error('Expected published terms');

  const { kind, locale, language, version, path, digest } = current;
  const data = {
    state: 'notice',
    version,
    receipt: {
      kind,
      locale,
      version: previous.version,
      digest: previous.digest,
      accepted_at: '2026-12-27T09:00:00Z',
    },
    documents: [{ kind, locale, language, version, path, digest }],
  };
  const controls = offered({ path: '/api/v2/account/terms/', method: 'GET' }, data);
  return Response.json(
    { data, ...controls },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

const dismiss = { name: 'Dismiss terms update' };

test('retry saves only the version and preserves the workspace through a racing focus read', async () => {
  const saving = Promise.withResolvers<Response>();
  const checking = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberNotice())
    .mockRejectedValueOnce(Error('offline'))
    .mockReturnValueOnce(saving.promise)
    .mockResolvedValueOnce(memberSession())
    .mockReturnValueOnce(checking.promise);
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  const button = await screen.findByRole('button', dismiss);
  const draft = screen.getByText('Guest draft');
  fireEvent.click(button);
  fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(4));
  fireEvent.focus(window);
  await waitFor(() => expect(request).toHaveBeenCalledTimes(6));
  expect(screen.getByText('Terms updated')).toBeTruthy();
  await act(async () => saving.resolve(new Response(null, { status: 204 })));
  await act(async () => checking.resolve(memberNotice()));
  expect(screen.queryByText('Terms updated')).toBeNull();
  expect(screen.getByText('Guest draft')).toBe(draft);
  const writes = request.mock.calls.filter(([, options]) => options?.method === 'POST');
  expect(writes).toHaveLength(2);

  for (const [url, options] of writes) {
    expect(url).toBe('/api/v2/account/terms/dismissals/');
    expect(options?.body).toBe(JSON.stringify({ version: notice('terms', 'en')?.version }));
  }
});

test('a late dismissal for the first member cannot hide another member’s notice', async () => {
  const saving = Promise.withResolvers<Response>();
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(memberSession())
    .mockResolvedValueOnce(memberNotice())
    .mockReturnValueOnce(saving.promise)
    .mockResolvedValueOnce(memberSession('663372c2-388d-456b-9feb-7c9f835b68a0'))
    .mockResolvedValueOnce(memberNotice());
  vi.stubGlobal('fetch', request);
  render(<PendingGate />);
  fireEvent.click(await screen.findByRole('button', dismiss));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  fireEvent.focus(window);
  await waitFor(() => expect(request).toHaveBeenCalledTimes(5));
  await act(async () => saving.resolve(new Response(null, { status: 204 })));
  expect(screen.getByRole('button', dismiss).hasAttribute('disabled')).toBe(false);
  expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
});
