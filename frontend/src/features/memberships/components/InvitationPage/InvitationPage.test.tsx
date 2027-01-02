import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import '@/shared/i18n';
import { SessionContext } from '@/features/account';
import Invitation from '@/pages/membership/invitation';
import { readAccount } from '@/features/account/services/account';
import {
  acceptInvitation,
  inspectInvitation,
  requestInvitationProof,
  resumeInvitation,
} from '@/features/memberships/services/invitation';

vi.mock('@/features/account/services/account', () => ({ readAccount: vi.fn() }));
vi.mock('@/features/memberships/services/invitation', () => ({
  inspectInvitation: vi.fn(),
  resumeGuestInvitation: vi.fn(),
  resumeInvitation: vi.fn(),
  requestInvitationProof: vi.fn(),
  acceptInvitation: vi.fn(),
}));
const user = {
  id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
  name: 'Alex Novak',
  image: null,
  role: 'member' as const,
  premium_styles: false,
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
};
const preview = { plan: 'Tea Lover', duration_months: 6, expires_at: '2027-01-15T12:00:00Z' };
const envelope = { data: preview, _links: {}, _actions: {} };
const login = vi.fn();
const refresh = vi.fn();
function context(account: typeof user | null) {
  return (
    <SessionContext.Provider
      value={{ user: account, failed: false, login, refresh, logout: vi.fn() }}
    >
      <Invitation />
    </SessionContext.Provider>
  );
}
beforeEach(() => {
  vi.mocked(readAccount).mockRejectedValue(new Error('Unavailable'));
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  history.replaceState(null, '', '/');
});

test('removes invitation token and resumes the server session after sign in', async () => {
  history.replaceState(null, '', '/membership/invitation#secret-token');
  vi.mocked(inspectInvitation).mockResolvedValue(preview);
  vi.mocked(resumeInvitation).mockResolvedValue(envelope);
  const screenView = render(context(null));
  await screen.findByText('Tea Lover · 6 months from acceptance');
  expect(location.hash).toBe('');
  expect(inspectInvitation).toHaveBeenCalledWith('secret-token', expect.any(AbortSignal));
  fireEvent.click(screen.getByRole('button', { name: 'Sign in or create an account' }));
  expect(login).toHaveBeenCalledOnce();
  screenView.rerender(context(user));
  await screen.findByText('Accept for Alex Novak');
  expect(resumeInvitation).toHaveBeenCalledOnce();
  vi.mocked(acceptInvitation).mockResolvedValue({
    data: { plan: 'Tea Lover', ends_at: null, created: true },
    _links: {},
    _actions: {},
  });
  fireEvent.click(screen.getByRole('button', { name: 'Accept gift' }));
  await screen.findByText('Your gift is ready');
  expect(acceptInvitation).toHaveBeenCalledWith(envelope, user.id, '');
  expect(refresh).toHaveBeenCalledOnce();
});

test('a previous account cannot receive a late proof response', async () => {
  history.replaceState(null, '', '/membership/invitation#secret-token');
  vi.mocked(inspectInvitation).mockResolvedValue(preview);
  vi.mocked(resumeInvitation).mockResolvedValue(envelope);
  const pending = Promise.withResolvers<Awaited<ReturnType<typeof requestInvitationProof>>>();
  vi.mocked(requestInvitationProof).mockReturnValue(pending.promise);
  const view = render(context(user));
  await screen.findByText('Accept for Alex Novak');
  fireEvent.click(screen.getByRole('button', { name: 'Send a verification code' }));
  view.rerender(context({ ...user, id: '2063c1a8-a2b7-4ee2-8c94-71fadb8e3441', name: 'Olena' }));
  pending.resolve({ data: { state: 'sent' }, _links: {}, _actions: {} });
  await waitFor(() => expect(screen.queryByLabelText('Verification code')).toBeNull());
});

test('shows the verified account email when the account has no display name', async () => {
  history.replaceState(null, '', '/membership/invitation#secret-token');
  vi.mocked(inspectInvitation).mockResolvedValue(preview);
  vi.mocked(resumeInvitation).mockResolvedValue(envelope);
  vi.mocked(readAccount).mockResolvedValue({
    data: {
      id: user.id,
      name: null,
      email: 'reader@example.test',
      method: 'password',
      receipt: null,
      protected: false,
    },
    _links: { self: { href: '/api/v2/account/' } },
    _actions: {},
  });
  render(context({ ...user, name: '' }));
  await screen.findByText('Accept for reader@example.test');
});
