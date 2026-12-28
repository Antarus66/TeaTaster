import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import type { LocalDraftProps } from '@/features/sharing';
import { Settings } from '@/features/shell/components/Settings/Settings';

afterEach(cleanup);

function show(draft: LocalDraftProps['draft'], member = false) {
  const back = vi.fn();
  const retry = vi.fn();
  const clear = vi.fn(async () => {});
  const onExit = member ? async () => false : undefined;
  const drafts = { owner: member ? 'member' : 'guest', draft, retry, clear, onExit };
  render(<Settings drafts={drafts} back={back} />);
  return { back, retry, clear };
}

test('direct guest controls return to the same draft without a dialog or grant actions', () => {
  const { back, clear } = show('available');
  expect(screen.getByRole('heading', { name: 'Local drafts' })).toBeDefined();
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
    'Clear draft now',
    'Back to tasting',
  ]);
  fireEvent.click(screen.getByText('Back to tasting'));
  expect(back).toHaveBeenCalledOnce();
  expect(clear).not.toHaveBeenCalled();
});

test('members can change their sign-out preference even before they start a draft', async () => {
  const { back } = show('empty', true);
  await waitFor(() => expect(screen.getByRole<HTMLInputElement>('checkbox').disabled).toBe(false));
  expect(screen.queryByText('Clear draft now')).toBeNull();
  fireEvent.click(screen.getByText('Home'));
  expect(back).toHaveBeenCalledOnce();
});

test('pending work can be resumed but cannot be cleared', () => {
  const { back } = show('pending');
  expect(screen.getByText(/unconfirmed save/)).toBeDefined();
  expect(screen.queryByText('Clear draft now')).toBeNull();
  fireEvent.click(screen.getByText('Back to tasting'));
  expect(back).toHaveBeenCalledOnce();
});

test.each(['unavailable', 'loading'] as const)('does not present %s storage as empty', (draft) => {
  const { retry } = show(draft);
  expect(screen.queryByText('No local drafts')).toBeNull();
  expect(screen.queryByText('Clear draft now')).toBeNull();

  if (draft === 'unavailable') {
    fireEvent.click(screen.getByText('Retry'));
    expect(retry).toHaveBeenCalledOnce();
  } else {
    expect(screen.getByRole('status')).toBeDefined();
  }
});
