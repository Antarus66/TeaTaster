import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { AccountPage } from '@/features/account/components/AccountPage/AccountPage';
import { SessionContext } from '@/features/account/hooks/useSession';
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

function page(user?: User | null, checking = false, failed = false) {
  const context = { user, checking, failed, refresh: vi.fn(), login: vi.fn(), logout: vi.fn() };
  return (
    <SessionContext.Provider value={context}>
      <AccountPage />
    </SessionContext.Provider>
  );
}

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
