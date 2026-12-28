import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { useDraftStorage } from '@/features/tasting/hooks/useDraftStorage';
import { fresh, key, load, Stale, write } from '@/features/tasting/services/drafts';

const wheel = {
  id: 1,
  revision: 1,
  root: { children: [{ id: 'a', kind: 'leaf', en: 'Tea', ua: 'Чай' }] },
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

async function openDraft(onSaved = vi.fn()) {
  const draft = fresh('guest', wheel, new Date().toISOString());
  write({ schema: 4, slots: { guest: [draft] } });
  const request = vi.fn((name, work) => Promise.resolve().then(work));
  vi.stubGlobal('navigator', { locks: { request } });

  const { result } = renderHook(() => useDraftStorage('guest', onSaved));
  await waitFor(() => expect(result.current.records).toEqual([draft]));

  return { result, request, draft };
}

test('retry after an initial read failure loads the original draft without replacing it', async () => {
  const draft = fresh('guest', wheel, new Date().toISOString());
  write({ schema: 4, slots: { guest: [draft] } });
  const request = vi.fn((name, work) => Promise.resolve().then(work));
  request.mockRejectedValueOnce(Error('unavailable'));
  vi.stubGlobal('navigator', { locks: { request } });
  const { result } = renderHook(() => useDraftStorage('guest', vi.fn()));
  await waitFor(() => expect(result.current.error).toBe('ui.draftError'));
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.records).toEqual([draft]));
  expect(result.current.error).toBe('');
  expect(load().slots.guest).toEqual([draft]);
});

test('form edits appear immediately while wheel changes wait for ordered writes', async () => {
  const { result, request } = await openDraft();
  const lock = Promise.withResolvers();
  request.mockImplementationOnce((name, work) => lock.promise.then(work));

  let notes;
  let picks;
  act(() => {
    notes = result.current.edit((draft) => ({ ...draft, notes: 'Fresh' }));
    picks = result.current.edit((draft) => ({ ...draft, picks: { a: [] } }));
  });

  window.dispatchEvent(new StorageEvent('storage', { key }));
  expect(result.current.records[0]).toMatchObject({ notes: 'Fresh', revision: 2 });
  expect(result.current.records[0].picks).toEqual({});
  expect(load().slots.guest[0].revision).toBe(1);

  await act(async () => {
    lock.resolve();
    expect(await Promise.all([notes, picks])).toEqual([true, true]);
  });

  expect(result.current.records[0]).toMatchObject({
    notes: 'Fresh',
    picks: { a: [] },
    revision: 3,
  });
  expect(load().slots.guest[0]).toMatchObject({ notes: 'Fresh', picks: { a: [] }, revision: 3 });
  expect(request).toHaveBeenCalledTimes(3);
});

test('only the saved revision can clear the draft and navigate to its result', async () => {
  const onSaved = vi.fn(async () => {
    expect(load().slots.guest).toEqual([]);
    return true;
  });
  const { result, draft } = await openDraft(onSaved);

  await act(async () => {
    await result.current.edit((current) => ({ ...current, notes: 'Fresh' }));
  });

  await expect(result.current.acknowledge(draft.id, 1, 42)).rejects.toBeInstanceOf(Stale);
  expect(onSaved).not.toHaveBeenCalled();
  expect(load().slots.guest[0].revision).toBe(2);

  await act(async () => {
    await result.current.acknowledge(draft.id, 2, 42);
  });
  expect(onSaved).toHaveBeenCalledWith(42);
  expect(result.current.records).toEqual([]);
});
