import { offered } from '#verification/openapi/cases/controls.mjs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { resetDiscovery } from '@/shared/http';
import { notice } from '@/shared/models/notices';
import { RegistrationGate } from '@/features/account/components/RegistrationGate/RegistrationGate';
import { RegistrationContext } from '@/features/account/hooks/contexts/registrationContext';
import { SessionContext } from '@/features/account/hooks/useSession';
import { useSessionState } from '@/features/account/hooks/useSessionState';
import { readSession, termsSource } from '@/features/account/services/session';

afterEach(() => {
  cleanup();
  localStorage.removeItem('tea.drafts');
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('a member can open account rights without an agreement or a terms request', async () => {
  const user = {
    id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
    name: 'Owner',
    image: null,
    premium_styles: false,
    role: 'member',
  };
  const data = { user, csrf: 'sample' };
  const controls = offered({ path: '/api/v2/session/', method: 'GET' }, data);
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json(
        { data, ...controls },
        { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
      ),
    );
  vi.stubGlobal('fetch', request);
  const source = termsSource(await readSession());
  expect(source).toBeDefined();
  render(
    <RegistrationContext.Provider value={source}>
      <RegistrationGate accountPage>Account access</RegistrationGate>
    </RegistrationContext.Provider>,
  );
  expect(screen.getByText('Account access')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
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

function PendingGate() {
  const { session, failed, checking, refresh } = useSessionState(show);
  const context = { user: session?.user, failed, checking, refresh, login: show, logout: show };
  return (
    <SessionContext.Provider value={context}>
      <RegistrationContext.Provider value={session && termsSource(session)}>
        <RegistrationGate>Guest draft</RegistrationGate>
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

test.each(['unknown version', 'changed digest'])(
  'after a 409 with %s only an explicit Retry reloads the same page and leaves the draft untouched',
  async (change) => {
    const reload = vi.fn();
    const url = '/new-degustation?draft=guest';
    vi.stubGlobal('location', { href: url, search: '?draft=guest', reload });
    const draft = JSON.stringify({ slots: { guest: [{ id: 'guest', picks: { lemon: 1 } }] } });
    localStorage.setItem('tea.drafts', draft);
    const conflict = Response.json(
      {
        type: 'urn:tea-taster:problem:draft-conflict',
        status: 409,
        title: 'Conflict',
        detail: 'Changed',
      },
      { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
    );
    const incompatible =
      change === 'unknown version' ? { version: '999.0.0' } : { digest: '0'.repeat(64) };
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(pendingSession('original'))
      .mockResolvedValueOnce(pendingReview())
      .mockResolvedValueOnce(conflict)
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
