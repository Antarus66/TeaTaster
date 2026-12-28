import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import {
  DraftControls,
  type LocalDraftProps,
} from '@/features/sharing/components/DraftControls/DraftControls';

afterEach(cleanup);

function controls(): LocalDraftProps {
  return {
    owner: 'guest',
    draft: 'available',
    revision: 'spring/1',
    clear: vi.fn(async () => {}),
    retry: vi.fn(),
  };
}

const button = (name: string) => screen.getByRole('button', { name });

test('cancelling keeps a guest draft and restores focus without enabling a sign-out preference', async () => {
  const props = controls();
  render(<DraftControls {...props} />);
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(screen.getByText(/30 days/)).toBeDefined();
  fireEvent.click(button('Clear draft now'));
  expect(document.activeElement).toBe(button('Cancel'));
  fireEvent.click(button('Cancel'));
  await waitFor(() => expect(document.activeElement).toBe(button('Clear draft now')));
  expect(props.clear).not.toHaveBeenCalled();
});

test('a confirmed clear stays busy until deletion finishes and focuses the updated status', async () => {
  const work = Promise.withResolvers<void>();
  const props = { ...controls(), clear: vi.fn(() => work.promise) };
  const view = render(<DraftControls {...props} />);
  fireEvent.click(button('Clear draft now'));
  fireEvent.click(button('Delete draft'));
  expect(button('Delete draft').hasAttribute('disabled')).toBe(true);
  expect(button('Cancel').hasAttribute('disabled')).toBe(true);
  fireEvent.click(button('Delete draft'));
  expect(props.clear).toHaveBeenCalledOnce();
  await act(async () => {
    work.resolve();
    view.rerender(<DraftControls {...props} draft="empty" />);
  });
  await waitFor(() => expect(document.activeElement).toBe(screen.getByText('No local drafts')));
  expect(screen.queryByRole('button')).toBeNull();
});

test('a new revision or a new owner invalidates the open confirmation', () => {
  const props = controls();
  const view = render(<DraftControls {...props} />);
  fireEvent.click(button('Clear draft now'));
  view.rerender(<DraftControls {...props} revision="spring/2" />);
  expect(screen.queryByText('Delete draft')).toBeNull();
  fireEvent.click(button('Clear draft now'));
  view.rerender(<DraftControls {...props} owner="member" revision="spring/2" />);
  expect(screen.queryByText('Delete draft')).toBeNull();
  expect(props.clear).not.toHaveBeenCalled();
});

test('a storage refresh keeps confirmation bound to the latest copy of the same revision', async () => {
  const first = controls();
  const refreshed = controls();
  const view = render(<DraftControls {...first} />);
  fireEvent.click(button('Clear draft now'));
  view.rerender(<DraftControls {...refreshed} />);
  fireEvent.click(button('Delete draft'));
  await screen.findByText('Clear draft now');
  expect(refreshed.clear).toHaveBeenCalledOnce();
  expect(first.clear).not.toHaveBeenCalled();
});

test('a failed removal retains work and requires confirmation even when retried', async () => {
  const props = controls();
  vi.mocked(props.clear).mockRejectedValueOnce(Error());
  render(<DraftControls {...props} />);
  fireEvent.click(button('Clear draft now'));
  fireEvent.click(button('Delete draft'));
  await screen.findByRole('alert');
  expect(screen.getByText('1 unsaved draft')).toBeDefined();
  fireEvent.click(button('Retry'));
  expect(button('Cancel')).toBeDefined();
  expect(props.clear).toHaveBeenCalledOnce();
});

test('a preference read or write failure can be retried without false success', async () => {
  const onExit = vi
    .fn<NonNullable<LocalDraftProps['onExit']>>()
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce(false)
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  render(<DraftControls {...controls()} owner="first" onExit={onExit} />);
  const checkbox = screen.getByRole<HTMLInputElement>('checkbox');
  await screen.findByRole('alert');
  expect(checkbox.disabled).toBe(true);
  fireEvent.click(button('Retry'));
  await waitFor(() => expect(checkbox.disabled).toBe(false));
  fireEvent.click(checkbox);
  await screen.findByRole('alert');
  expect(checkbox.checked).toBe(false);
  fireEvent.click(button('Retry'));
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  fireEvent.click(checkbox);
  await waitFor(() => expect(checkbox.checked).toBe(true));
  expect(onExit.mock.calls).toEqual([[], [undefined], [true], [undefined], [true]]);
});

test('a late preference response is ignored after an account switch', async () => {
  const work = Promise.withResolvers<boolean>();
  const props = controls();
  const first = () => work.promise;
  const second = async () => false;
  const view = render(<DraftControls {...props} owner="first" onExit={first} />);
  view.rerender(<DraftControls {...props} owner="second" onExit={second} />);
  const checkbox = screen.getByRole<HTMLInputElement>('checkbox');
  await waitFor(() => expect(checkbox.disabled).toBe(false));
  await act(async () => work.resolve(true));
  expect(checkbox.checked).toBe(false);
});

test('loading, unavailable storage and an unconfirmed save never offer clearing', () => {
  const props = controls();
  const view = render(<DraftControls {...props} draft="loading" />);
  expect(screen.queryByRole('button')).toBeNull();
  view.rerender(<DraftControls {...props} draft="unavailable" />);
  expect(screen.queryByText('No local drafts')).toBeNull();
  fireEvent.click(button('Retry'));
  expect(props.retry).toHaveBeenCalledOnce();
  view.rerender(<DraftControls {...props} draft="pending" />);
  expect(screen.getByText(/unconfirmed save/)).toBeDefined();
  expect(screen.queryByRole('button')).toBeNull();
});
