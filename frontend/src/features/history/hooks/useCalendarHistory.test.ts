import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { useCalendarHistory } from '@/features/history/hooks/useCalendarHistory';
import { loadMonth } from '@/features/history/services/month';
import { loadHistory } from '@/features/history/services/historyService';

vi.mock('@/features/history/services/month', () => ({ loadMonth: vi.fn() }));
vi.mock('@/features/history/services/historyService', () => ({ loadHistory: vi.fn() }));
const month = vi.mocked(loadMonth);
const list = vi.mocked(loadHistory);
const row = { id: 1, name: 'Spring', startedAt: '2026-12-01T10:00:00Z' };

beforeEach(() => {
  month.mockReset().mockResolvedValue([row]);
  const data = { total: 0, aromas: [], results: [] };
  const link = { href: '/api/v2/tastings/?page=2' };
  list.mockReset().mockResolvedValue([
    data,
    [],
    {
      data: { ...data, profile_faces: [] },
      _items: {},
      _links: { self: { href: '/api/v2/tastings/' }, next: link },
      _actions: {},
    },
  ]);
});
afterEach(cleanup);

function setup() {
  return renderHook(
    ({ owner }) => useCalendarHistory(owner, { start: '2025-01-01' }, '2026-12-29'),
    { initialProps: { owner: 'first' }, reactStrictMode: true },
  );
}

test('browsing without selection preserves page and selecting never overwrites applied bounds', async () => {
  const { result } = setup();
  await waitFor(() => expect(result.current.canNext).toBe(true));
  act(() => result.current.goToPage(2));
  await waitFor(() => expect(result.current.pending).toBe(false));
  act(() => result.current.calendar.changeMonth('2026-11'));
  await waitFor(() => expect(result.current.calendar.activity.state).toBe('ready'));
  expect(result.current.page).toBe(2);
  expect(list).toHaveBeenCalledTimes(2);
  act(() => result.current.calendar.pick('2026-11-02'));
  await waitFor(() => expect(result.current.pending).toBe(false));
  expect(list).toHaveBeenLastCalledWith({ start: '2026-11-02', end: '2026-11-02' }, 1, undefined);
  expect(result.current.query).toEqual({ start: '2025-01-01' });
  expect(month).toHaveBeenCalledTimes(2);
  act(() => result.current.calendar.changeMonth('2026-10'));
  await waitFor(() => expect(result.current.pending).toBe(false));
  expect(list).toHaveBeenLastCalledWith({ start: '2025-01-01' }, 1, undefined);
  act(() => result.current.update({ end: '2026-03-15' }));
  expect(result.current.calendar.month).toBe('2026-03');
  await waitFor(() => expect(result.current.calendar.activity.state).toBe('ready'));
});

test('obsolete successes and failures stay hidden across navigation and owner changes', async () => {
  const first = Promise.withResolvers<readonly (typeof row)[]>();
  const second = Promise.withResolvers<readonly (typeof row)[]>();
  month
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)
    .mockResolvedValue([]);
  const { result, rerender, unmount } = setup();
  await waitFor(() => expect(month).toHaveBeenCalledOnce());
  act(() => result.current.calendar.changeMonth('2026-10'));
  await waitFor(() => expect(month).toHaveBeenCalledTimes(2));
  rerender({ owner: 'next' });
  expect(result.current.calendar.activity.state).toBe('loading');
  await waitFor(() => expect(result.current.calendar.activity.state).toBe('ready'));
  await act(async () => {
    first.resolve([row]);
    second.reject(Error('old'));
  });
  expect(result.current.calendar.activity).toEqual({ state: 'ready', entries: [] });
  unmount();
  expect(month.mock.calls[2][3]()).toBe(false);
});

test('refresh updates an emptied day without losing the removable selection', async () => {
  const { result } = setup();
  await waitFor(() => expect(result.current.calendar.activity.state).toBe('ready'));
  act(() => result.current.calendar.pick('2026-12-01'));
  await waitFor(() => expect(result.current.pending).toBe(false));
  month.mockResolvedValue([]);
  act(() => result.current.refresh());
  await waitFor(() =>
    expect(result.current.calendar.activity).toEqual({ state: 'ready', entries: [] }),
  );
  expect(result.current.calendar.selected).toBe('2026-12-01');
  act(() => result.current.calendar.pick('2026-12-01'));
  await waitFor(() => expect(result.current.pending).toBe(false));
  expect(result.current.calendar.selected).toBeUndefined();
  expect(result.current.page).toBe(1);
});
