import React from 'react';
import { vi, test, expect, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import Detail from '../pages/tastings/[id]';
import Shared from '../pages/share/[token]';
import { comparison } from '../stories/springMist';
import '../i18n/i18n';

const { api, start } = vi.hoisted(() => ({ api: vi.fn(), start: vi.fn() }));
vi.mock('../components/session', () => ({
  api,
  useSession: () => ({ user: { id: 'test' } }),
}));
vi.mock('../components/Drafts', () => ({
  useDraft: () => ({ start, ready: true }),
}));
vi.mock('next/router', () => ({
  useRouter: () => ({ query: { token: 'sample', id: '1' } }),
}));
beforeEach(() =>
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  ),
);
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});
const byName = (name) => screen.getByRole('button', { name });
test('failed edits retain values and cancel returns to the same selection', async () => {
  api
    .mockResolvedValueOnce(comparison)
    .mockRejectedValueOnce(new Error('Could not save'));
  render(<Detail />);
  fireEvent.click(await screen.findByRole('button', { name: /^Infusion 3\b/ }));
  fireEvent.click(byName('Edit metadata'));
  const notes = screen.getByRole('textbox');
  fireEvent.change(notes, { target: { value: 'Retain this note' } });
  fireEvent.click(byName('Apply corrections'));
  expect((await screen.findByRole('alert')).textContent).toContain(
    'Could not save',
  );
  expect(notes.value).toBe('Retain this note');
  expect(api.mock.calls[1][1].groups.map((g) => g.number)).toEqual([1, 2, 3]);
  fireEvent.click(byName('Cancel'));
  expect(byName(/^Infusion 3\b/).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(byName('Taste again'));
  expect(start).toHaveBeenCalledWith(comparison.tea.id);
});
test('archived teas keep sharing and editing', async () => {
  api.mockResolvedValueOnce({
    ...comparison,
    tea: { ...comparison.tea, archived_at: '2026-01-01' },
  });
  render(<Detail />);
  expect(await screen.findByText('Spring Mist')).toBeTruthy();
  expect(screen.queryByText('Taste again')).toBeNull();
  expect(byName('Share')).toBeTruthy();
  expect(byName('Edit metadata')).toBeTruthy();
});
test('public review rechecks the link on focus and never requests private data', async () => {
  api
    .mockResolvedValueOnce(comparison)
    .mockRejectedValueOnce(new Error('Trashed'))
    .mockResolvedValueOnce(comparison);
  render(<Shared />);
  expect(await screen.findByText('Spring Mist')).toBeTruthy();
  expect(
    screen.queryByText(/Share|Edit metadata|Move to trash|Taste again/),
  ).toBeNull();
  fireEvent(window, new Event('focus'));
  expect(await screen.findByText('Unavailable')).toBeTruthy();
  fireEvent(window, new Event('focus'));
  expect(await screen.findByText('Spring Mist')).toBeTruthy();
  expect(api.mock.calls.map(([url]) => url)).toEqual(
    Array(3).fill('public/tastings/sample/'),
  );
});
