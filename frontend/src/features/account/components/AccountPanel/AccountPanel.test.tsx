import { afterEach, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import '@/shared/i18n';
import type { AccountAccess } from '@/features/account/types/access';
import { AccountPanel } from '@/features/account/components/AccountPanel/AccountPanel';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function controls(): AccountAccess {
  return {
    details: { name: 'First', email: null, method: null, receipt: null },
    exportData: vi.fn(async () => new Blob(['{}'])),
    erase: vi.fn(async () => {}),
    verifyDelete: vi.fn(),
    verifyExport: vi.fn(),
    staff: false,
  };
}

function fixture(access: AccountAccess, onErased = vi.fn()) {
  const state = { kind: 'ready' as const, access };
  return (
    <AccountPanel
      key={access.details.name + String(Boolean(access.erase))}
      state={state}
      erased={onErased}
      refresh={vi.fn()}
    />
  );
}

function downloads() {
  const create = vi.fn(() => 'blob:fixture');
  const revoke = vi.fn();
  class FileURL extends URL {
    static createObjectURL = create;
    static revokeObjectURL = revoke;
  }
  vi.stubGlobal('URL', FileURL);
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  return { create, revoke, click };
}

test('exports once per intent and releases the temporary URL on success and browser failure', async () => {
  const access = controls();
  const { create, revoke, click } = downloads();
  render(fixture(access));
  const button = screen.getByRole('button', { name: 'Export data' });
  fireEvent.click(button);
  fireEvent.click(button);
  await waitFor(() => expect(revoke).toHaveBeenCalledWith('blob:fixture'));
  expect(create).toHaveBeenCalledTimes(1);
  expect(access.exportData).toHaveBeenCalledTimes(1);
  click.mockImplementationOnce(() => {
    throw Error();
  });
  fireEvent.click(button);
  await screen.findByRole('alert');
  expect(revoke).toHaveBeenCalledTimes(2);
  fireEvent.click(button);
  await screen.findByText('JSON download started');
  expect(revoke).toHaveBeenCalledTimes(3);
});

test('a protected account retains export without offering any deletion or verification command', () => {
  const access = controls();
  render(fixture({ ...access, staff: true }));
  expect(screen.getByRole('button', { name: 'Export data' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: /delete/i })).toBeNull();
  expect(screen.getByText('Contact the privacy team to close a staff account.')).toBeTruthy();
});

test('a replaced account cannot download a previous export or confirm another deletion', async () => {
  const access = controls();
  const { create } = downloads();
  const view = render(fixture(access));
  fireEvent.click(screen.getByRole('button', { name: 'Export data' }));
  const next = controls();
  next.details.name = 'Second';
  view.rerender(fixture(next));
  await act(async () => {});
  expect(create).not.toHaveBeenCalled();
  expect(screen.queryByText('First')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
  expect(screen.getByRole('dialog')).toBeTruthy();
  view.rerender(fixture(access));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(next.erase).not.toHaveBeenCalled();
});

test('fresh confirmation remains mandatory after verification and cancellation', async () => {
  const access = controls();
  const stale = { ...access, erase: undefined };
  const erased = vi.fn();
  const view = render(fixture(stale, erased));
  fireEvent.click(screen.getByRole('button', { name: 'Verify to delete' }));
  expect(access.verifyDelete).toHaveBeenCalledTimes(1);
  expect(access.verifyExport).not.toHaveBeenCalled();
  view.rerender(fixture(access, erased));
  const button = screen.getByRole('button', { name: 'Delete account' });
  fireEvent.click(button);
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(access.erase).not.toHaveBeenCalled();
  fireEvent.click(button);
  fireEvent.click(screen.getByRole('button', { name: 'Delete permanently' }));
  await waitFor(() => expect(erased).toHaveBeenCalledTimes(1));
  expect(access.erase).toHaveBeenCalledTimes(1);
});
