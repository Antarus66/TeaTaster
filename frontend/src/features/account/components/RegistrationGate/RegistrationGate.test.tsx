import { offered } from '#verification/openapi/cases/controls.mjs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { resetDiscovery } from '@/shared/http';
import { notice } from '@/shared/models/notices';
import { RegistrationGate } from '@/features/account/components/RegistrationGate/RegistrationGate';
import { RegistrationContext } from '@/features/account/hooks/registrationContext';
import { SessionContext } from '@/features/account/hooks/useSession';
import { useSessionState } from '@/features/account/hooks/useSessionState';
import { readSession, termsSource } from '@/features/account/services/session';

afterEach(() => {
  cleanup();
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('a member can open account rights without an agreement or a terms request', async () => {
  const user = {
    id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
    name: 'Owner',
    image: null,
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

function pendingReview() {
  const path = '/api/v2/account/terms/';
  const entry = notice('terms', 'en');

  if (!entry) throw Error('Expected the current English terms');

  const { kind, locale, version, language, digest } = entry;
  const data = {
    state: 'registration',
    version,
    receipt: null,
    documents: [{ kind, locale, version, language, digest, path: entry.path }],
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
