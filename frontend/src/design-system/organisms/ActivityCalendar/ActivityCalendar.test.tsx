import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { ActivityCalendar } from '@/design-system/organisms/ActivityCalendar/ActivityCalendar';

afterEach(cleanup);

function setup(month = '2026-01') {
  const onMonth = vi.fn();
  const onPick = vi.fn();
  const days = new Map([
    ['2026-01-03', { label: '3 January, 4 tastings', count: 4, preview: 'Silver Needle' }],
  ]);
  render(
    <ActivityCalendar
      today="2026-01-03"
      selected="2026-01-03"
      month={month}
      labels={{ previous: 'Back', next: 'Next', reset: 'Today', name: 'Activity' }}
      summary="4 tastings"
      days={days}
      locale="en-GB"
      onMonth={onMonth}
      onPick={onPick}
    />,
  );
  return { onMonth, onPick };
}

test('moves across years and stops at this month', () => {
  const { onMonth } = setup();
  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  expect(onMonth).toHaveBeenCalledWith('2025-12');
  expect(screen.getByRole('button', { name: 'Next' }).hasAttribute('disabled')).toBe(true);
  expect(screen.queryByText('Today')).toBeNull();
  expect(screen.getAllByRole('columnheader', { hidden: true })[0].textContent).toBe('Mon');
});

test('returns from an empty past month', () => {
  const { onMonth } = setup('2025-11');
  fireEvent.click(screen.getByText('Today'));
  expect(onMonth).toHaveBeenCalledWith('2026-01');
});

test('keeps focus navigation on unmarked days, caps dots and reports full activity', () => {
  const { onPick } = setup();
  const day = screen.getByRole('button', { name: '3 January, 4 tastings' });
  expect(day.querySelectorAll('i')).toHaveLength(3);
  expect(day.getAttribute('aria-current')).toBe('date');
  expect(day.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(day);
  expect(onPick).toHaveBeenCalledWith('2026-01-03');
  fireEvent.keyDown(day, { key: 'ArrowRight' });
  const next = screen.getByText('4').closest('button');
  expect(document.activeElement).toBe(next);
  fireEvent.click(screen.getByText('4'));
  expect(onPick).toHaveBeenCalledTimes(1);
});
