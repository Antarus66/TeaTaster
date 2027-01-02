import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { CurrentMembership } from '@/features/memberships/components/CurrentMembership/CurrentMembership';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const lover = {
  key: 'lover',
  name: 'Tea Lover',
  benefits: ['premium_wheels'],
  ends_at: null,
  fallback: null,
};
test('shows the effective plan and included benefits', () => {
  render(<CurrentMembership value={lover} refresh={vi.fn()} />);
  expect(screen.getByText('Tea Lover')).toBeTruthy();
  expect(screen.getByText('Premium wheels')).toBeTruthy();
  expect(screen.getByText('Lifetime membership')).toBeTruthy();
});
test('requests a fresh membership at expiration and hides stale access', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-01-02T00:00:00Z'));
  const refresh = vi.fn();
  const expired = { ...lover, ends_at: '2027-01-01T00:00:00Z', fallback: 'Free' };
  const view = render(<CurrentMembership value={expired} refresh={refresh} />);
  expect(refresh).toHaveBeenCalledOnce();
  expect(screen.queryByText('Tea Lover')).toBeNull();
  view.rerender(<CurrentMembership value={expired} refresh={refresh} />);
  expect(refresh).toHaveBeenCalledOnce();
});

test('reschedules long memberships until the actual expiry', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-01-02T00:00:00Z'));
  const refresh = vi.fn();
  render(
    <CurrentMembership value={{ ...lover, ends_at: '2027-03-02T00:00:00Z' }} refresh={refresh} />,
  );
  act(() => vi.advanceTimersByTime(2147483647));
  expect(refresh).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(2147483647));
  expect(refresh).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1000000000));
  expect(refresh).toHaveBeenCalled();
  expect(screen.queryByText('Tea Lover')).toBeNull();
});
