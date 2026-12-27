import React from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import Detail from '@/pages/tastings/[id]';
import Shared from '@/pages/share/[token]';
import { comparison } from '@stories/review/springMist';
import '@/shared/i18n';

const { navigate, start } = vi.hoisted(() => ({ navigate: vi.fn(), start: vi.fn() }));

vi.mock('@/shared/http', async (importOriginal) => ({
  ...(await importOriginal()),
  navigate,
  observedTag: () => '"reviewed"',
}));

vi.mock('@/features/account', () => ({
  useSession: () => ({ user: { id: 'test' } }),
}));

vi.mock('@/features/tasting', () => ({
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

function publicDocument(changes = {}) {
  const { tea, wheel, started_at, rating, tracking, groups } = comparison;
  return {
    data: {
      started_at,
      rating,
      tracking,
      groups,
      tea: { name: tea.name, type_name: tea.type_name, producer: tea.producer, year: tea.year },
      wheel: { revision: wheel.revision, root: wheel.root },
      ...changes,
    },
    _links: {},
    _actions: {},
  };
}

function onlyPublic(count) {
  expect(navigate.mock.calls).toEqual(
    Array(count).fill(['v2_public_tasting', { token: 'sample' }]),
  );
}

const byName = (name) => screen.getByRole('button', { name });

test('public session strengths are informative and require only the public request', async () => {
  const id = comparison.groups[0].picks[0];
  navigate.mockResolvedValueOnce(
    publicDocument({
      tracking: false,
      groups: [{ picks: [id], intensities: { [id]: 5 } }],
    }),
  );
  render(<Shared />);
  const badge = await screen.findByText('5');
  expect(badge.closest('button')).toBeNull();
  expect(screen.queryByRole('slider')).toBeNull();
  onlyPublic(1);
});

test('failed edits retain values and cancel returns to the same selection', async () => {
  navigate
    .mockResolvedValueOnce({ data: comparison })
    .mockRejectedValueOnce(new Error('Could not save'));
  render(<Detail />);
  fireEvent.click(await screen.findByRole('button', { name: /^Infusion 3\b/ }));
  fireEvent.click(byName('Edit metadata'));
  const notes = screen.getByRole('textbox');
  fireEvent.change(notes, { target: { value: 'Retain this note' } });
  fireEvent.click(byName('Apply corrections'));
  expect((await screen.findByRole('alert')).textContent).toContain('Could not save');
  expect(notes.value).toBe('Retain this note');
  expect(navigate.mock.calls[1][1].body.groups.map((g) => g.number)).toEqual([1, 2, 3]);
  fireEvent.click(byName('Cancel'));
  expect(byName(/^Infusion 3\b/).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(byName('Taste again'));
  expect(start).toHaveBeenCalledWith(comparison.tea.id);
});

test('archived teas keep sharing and editing', async () => {
  navigate.mockResolvedValueOnce({
    data: {
      ...comparison,
      tea: { ...comparison.tea, archived_at: '2026-01-01' },
    },
  });
  render(<Detail />);
  expect(await screen.findByText('Spring Mist')).toBeTruthy();
  expect(screen.queryByText('Taste again')).toBeNull();
  expect(byName('Privacy')).toBeTruthy();
  expect(byName('Edit metadata')).toBeTruthy();
});

test('public review rechecks the link on focus and never requests private data', async () => {
  navigate
    .mockResolvedValueOnce(publicDocument())
    .mockRejectedValueOnce(new Error('Trashed'))
    .mockResolvedValueOnce(publicDocument());
  render(<Shared />);
  expect(await screen.findByText('Spring Mist')).toBeTruthy();
  expect(screen.queryByText(/Share|Edit metadata|Move to trash|Taste again/)).toBeNull();
  fireEvent(window, new Event('focus'));
  expect(await screen.findByText('Unavailable')).toBeTruthy();
  fireEvent(window, new Event('focus'));
  expect(await screen.findByText('Spring Mist')).toBeTruthy();
  onlyPublic(3);
});

test('failure leaves trash and all infusion choices available', async () => {
  navigate
    .mockResolvedValueOnce({ data: comparison })
    .mockRejectedValueOnce(new Error('Cannot trash'));
  render(<Detail />);
  fireEvent.click(await screen.findByRole('button', { name: /^Infusion 3/ }));
  fireEvent.click(byName('Move to trash'));
  expect((await screen.findByRole('alert')).textContent).toContain('Cannot trash');
  expect(byName(/^Infusion 3/).getAttribute('aria-pressed')).toBe('true');
  expect(byName('Move to trash').disabled).toBe(false);
  expect(start).not.toHaveBeenCalled();
});

test('public untracked view rechecks the same token on page restoration', async () => {
  navigate
    .mockResolvedValueOnce(
      publicDocument({
        tracking: false,
        groups: [{ picks: ['0'], seconds: 20 }],
      }),
    )
    .mockRejectedValueOnce(new Error('Gone'));
  render(<Shared />);
  expect(await screen.findByText(/20 s/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Move to trash' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'All infusions' })).toBeNull();
  fireEvent(window, new Event('pageshow'));
  expect(await screen.findByText('Unavailable')).toBeTruthy();
  onlyPublic(2);
});

test('a late public response cannot restore access after a revoked focus check', async () => {
  const first = Promise.withResolvers();
  navigate.mockReturnValueOnce(first.promise).mockRejectedValueOnce(new Error('Revoked'));
  render(<Shared />);
  fireEvent(window, new Event('focus'));
  expect(await screen.findByText('Unavailable')).toBeTruthy();
  await act(async () => first.resolve(publicDocument()));
  expect(screen.getByText('Unavailable')).toBeTruthy();
  expect(screen.queryByText('Spring Mist')).toBeNull();
  onlyPublic(2);
});
