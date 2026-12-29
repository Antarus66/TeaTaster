import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@/shared/i18n';
import {
  WheelAvailability,
  type WheelRow,
  type OrderResult,
} from '@/design-system/organisms/WheelAvailability/WheelAvailability';

vi.mock('@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview', () => ({
  WheelPreview: () => null,
}));
afterEach(cleanup);
const rows: WheelRow[] = [
  { id: '1', key: 'shino', name: 'Shino', style: 'shino', primary: true, enabled: true },
  { id: 'brush', style: 'brush', enabled: true, primary: false },
  { id: 'ripple', style: 'ripple', enabled: false, primary: false },
  { id: 'folds', style: 'folds', enabled: true, primary: false },
];
function screenFor(save: () => Promise<OrderResult>, choices = rows) {
  const onRefresh = vi.fn();
  const onReorder = vi.fn(save);
  const onChange = vi.fn();
  render(<WheelAvailability rows={choices} {...{ onReorder, onRefresh, onChange }} />);
  return { onRefresh, onReorder, onChange };
}
const ids = () => screen.queryAllByRole('listitem').map((row) => row.dataset.id);
const ripple = () => screen.getByRole('button', { name: /Move · Ripple pools · Off/ });
const up = () => fireEvent.keyDown(ripple(), { key: 'ArrowUp' });
test('omit empty groups and lock singletons', () => {
  screenFor(async () => 'saved', rows.slice(0, 1));
  expect(screen.getAllByRole('list')).toHaveLength(1);
  expect(screen.getByRole('button', { name: /Move/ }).hasAttribute('disabled')).toBe(true);
});
test('move a hidden row once while saving, preserve ranks and focus', async () => {
  let finish: (value: OrderResult) => void = () => {};
  const { onReorder, onChange } = screenFor(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  up();
  expect(ids()).toEqual(['1', 'ripple', 'brush', 'folds']);
  fireEvent.keyDown(ripple(), { key: 'ArrowDown' });
  fireEvent.click(screen.getByRole('switch', { name: 'Ripple pools' }));
  expect(onChange).not.toHaveBeenCalled();
  expect(onReorder).toHaveBeenCalledExactlyOnceWith({
    section: 'premium',
    before: ['brush', 'ripple', 'folds'],
    order: ['ripple', 'brush', 'folds'],
  });
  expect(screen.getByText(/Saving order/)).toBeTruthy();
  finish('saved');
  await screen.findByText(/Ripple pools · Off · Order saved/);
  await waitFor(() => expect(document.activeElement).toBe(ripple()));
  expect(screen.getByRole('button', { name: /Paper folds · 2\/2/ })).toBeTruthy();
});
test.each(['rejected', 'conflict', 'unknown'] as const)(
  'restore confirmed rows on %s and request a fresh read',
  async (result) => {
    const { onRefresh, onReorder } = screenFor(async () => result);
    up();
    const alert = await screen.findByRole('alert');
    expect(ids()).toEqual(['1', 'brush', 'ripple', 'folds']);
    expect(alert.textContent).not.toMatch(/Order saved/);

    if (result === 'conflict') expect(onRefresh).toHaveBeenCalledWith(true);

    if (result !== 'rejected') {
      up();
      expect(onReorder).toHaveBeenCalledTimes(1);
    }

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onRefresh).toHaveBeenLastCalledWith(false);
  },
);
