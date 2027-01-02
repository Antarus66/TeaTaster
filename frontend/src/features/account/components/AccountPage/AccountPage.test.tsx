import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { AccountPage } from '@/features/account/components/AccountPage/AccountPage';
import { SessionContext } from '@/features/account/hooks/useSession';
import { TermsReviewContext } from '@/features/account/hooks/contexts/termsReviewContext';
import { readAccount } from '@/features/account/services/account';
import type { AccountResponse } from '@/features/account/types/account.types';
import type { User } from '@/features/account/types/session';

const replace = vi.hoisted(() => vi.fn());
vi.mock('next/router', () => ({ useRouter: () => ({ replace }) }));
vi.mock('@/features/account/services/account', () => ({ readAccount: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const first: User = {
  id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
  name: 'First',
  image: null,
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
  premium_styles: false,
  role: 'member',
};
const second: User = { ...first, id: 'db698015-cba2-45d7-8fa9-a4b985a5640b', name: 'Second' };

function details({ name, id }: User): AccountResponse {
  return {
    data: { id, name, protected: false, email: null, method: null, receipt: null },
    _links: { self: { href: '/api/v2/account/' } },
    _actions: {},
  };
}

function page(user?: User | null, checking = false, failed = false, resume?: () => void) {
  const context = { user, checking, failed, refresh: vi.fn(), login: vi.fn(), logout: vi.fn() };
  return (
    <SessionContext.Provider value={context}>
      <AccountPage resume={resume} />
    </SessionContext.Provider>
  );
}

test('only an outstanding review replaces the ordinary return action alongside account rights', async () => {
  vi.mocked(readAccount).mockResolvedValue(details(first));
  const reopen = vi.fn();
  const resume = vi.fn();
  const account = page(first, false, false, resume);
  const current = render(
    <TermsReviewContext.Provider value={{ state: 'required', reopen }}>
      {account}
    </TermsReviewContext.Provider>,
  );
  await screen.findByText('First');
  fireEvent.click(screen.getByRole('button', { name: 'Review terms' }));
  expect(reopen).toHaveBeenCalledOnce();
  expect(resume).not.toHaveBeenCalled();
  expect(screen.getByText('Privacy requests')).toBeTruthy();
  current.rerender(
    <TermsReviewContext.Provider value={{ state: 'notice', reopen }}>
      {account}
    </TermsReviewContext.Provider>,
  );
  expect(screen.queryByText('Review terms')).toBeNull();
  fireEvent.click(screen.getByText('Back to tasting'));
  expect(resume).toHaveBeenCalledOnce();
  current.rerender(page(first));
  expect(await screen.findByRole('button', { name: 'Home' })).toBeTruthy();
});

test('a late read cannot reveal details after switching accounts', async () => {
  const pending = Promise.withResolvers<AccountResponse>();
  const read = vi.mocked(readAccount);
  read.mockReturnValueOnce(pending.promise).mockResolvedValueOnce(details(second));
  const current = render(page(first));
  current.rerender(page(second));
  await screen.findByText('Second');
  await act(async () => pending.resolve(details(first)));
  expect(read.mock.calls[0][1]?.aborted).toBe(true);
  expect(screen.queryByText('First')).toBeNull();
  expect(screen.getByText('Second')).toBeTruthy();
  expect(screen.getByText('No verified email')).toBeTruthy();
  expect(screen.getByText('Provider unavailable')).toBeTruthy();
  expect(screen.getByText('No acceptance recorded')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /verify|export|delete/i })).toBeNull();
});

test('unresolved and failed sessions conceal the last read and only a confirmed guest redirects', async () => {
  vi.mocked(readAccount).mockResolvedValue(details(first));
  const current = render(page(first));
  await screen.findByText('First');
  current.rerender(page(first, true));
  expect(screen.queryByText('First')).toBeNull();
  current.rerender(page(first, false, true));
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.queryByText('First')).toBeNull();
  current.rerender(page());
  expect(replace).not.toHaveBeenCalled();
  current.rerender(page(null));
  expect(replace).toHaveBeenCalledWith('/');
});

test('shows membership only with the current account details', async () => {
  vi.mocked(readAccount).mockResolvedValue(details(first));
  const context = {
    user: first,
    checking: false,
    failed: false,
    refresh: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  };
  const view = render(
    <SessionContext.Provider value={context}>
      <AccountPage membership={<span>Tea Lover membership</span>} />
    </SessionContext.Provider>,
  );
  expect(screen.queryByText('Tea Lover membership')).toBeNull();
  expect(await screen.findByText('Tea Lover membership')).toBeTruthy();
  view.rerender(
    <SessionContext.Provider value={{ ...context, checking: true }}>
      <AccountPage membership={<span>Tea Lover membership</span>} />
    </SessionContext.Provider>,
  );
  expect(screen.queryByText('Tea Lover membership')).toBeNull();
  view.rerender(
    <SessionContext.Provider value={{ ...context, failed: true }}>
      <AccountPage membership={<span>Tea Lover membership</span>} />
    </SessionContext.Provider>,
  );
  expect(screen.queryByText('Tea Lover membership')).toBeNull();
});
