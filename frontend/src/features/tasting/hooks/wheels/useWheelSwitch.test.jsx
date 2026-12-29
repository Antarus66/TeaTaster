import React from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { WheelAccessScope } from '@/features/tasting/components/WheelAccessScope';
import { DraftContext, useDraft } from '@/features/tasting/hooks/useDraft';
import { useDraftStorage } from '@/features/tasting/hooks/useDraftStorage';
import { useWheelSwitch } from '@/features/tasting/hooks/wheels/useWheelSwitch';
import { submission } from '@/features/tasting/models/draft';
import { fresh, load, write } from '@/features/tasting/services/drafts';

const published = '2026-03-01T10:00:00Z';
const minimal = { key: 'minimal', name: 'Minimalist', style: 'minimalist', artwork_version: 1 };
const room = { key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 };
const lotus = { key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 1 };
const alternatives = [
  { id: 1, ...room },
  { id: 2, ...minimal },
  { id: 3, ...lotus },
];
const leaf = { id: 'a', color: '', kind: 'leaf', en: 'Honey', ua: 'Мед', cs: 'Med' };
const root = { color: 'white', children: [leaf, { ...leaf, id: 'b', en: 'Rose' }] };
const legacy = { id: 1, revision: 2, published, root };
const original = { ...legacy, edition: room, alternatives };
const target = { ...legacy, id: 2, edition: minimal, root: { ...root, children: [leaf] } };
const next = { ...legacy, id: 3, edition: lotus };
const initial = {
  ...fresh('guest', original, published),
  tracking: true,
  tea: 3,
  current: 4,
  notes: 'Keep',
  brewing: { 4: { seconds: '14' } },
  picks: { a: [1, 4], b: [4] },
  intensities: { 1: { a: 2 }, 4: { a: 5, b: 3 } },
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

async function openDraft(
  draft = initial,
  request = vi.fn().mockResolvedValue(target),
  enabled = true,
) {
  write({ schema: 4, slots: { guest: [draft] } });
  const lock = vi.fn((name, work) => Promise.resolve().then(work));
  vi.stubGlobal('navigator', { locks: { request: lock } });
  let access = enabled ? { generation: 1, granted: true } : undefined;

  function Wrapper({ children }) {
    const storage = useDraftStorage('guest', vi.fn());
    const value = { draft: storage.records?.[0], edit: storage.edit, ready: !!storage.records };
    return (
      <WheelAccessScope access={access}>
        <DraftContext.Provider value={value}>{children}</DraftContext.Provider>
      </WheelAccessScope>
    );
  }

  const { result, rerender, unmount } = renderHook(
    () => ({ ...useWheelSwitch(request), ...useDraft() }),
    { wrapper: Wrapper },
  );
  await waitFor(() => expect(result.current.draft).toEqual(draft));

  function session(next) {
    access = next;
    rerender();
  }

  const choose = (index = 1) => result.current.picker.choose(result.current.picker.options[index]);
  return { choose, result, request, lock, session, unmount };
}

test('locked editions never request or mutate a draft', async () => {
  const { result, choose, request, session } = await openDraft();
  session({ generation: 2, granted: false });
  await act(() => choose(1));
  await act(() => choose(2));
  expect(request).not.toHaveBeenCalled();
  expect(result.current.draft).toEqual(initial);
});

test('switches with a pinned GET, stores a single revision, then undoes the entire switch', async () => {
  const { result, choose, request } = await openDraft();
  await act(() => choose());
  expect(request).toHaveBeenCalledExactlyOnceWith('wheels/2/', undefined, 'GET', { version: 'v2' });
  const replacement = {
    ...initial,
    wheel: { ...target, alternatives },
    picks: { a: [1, 4] },
    intensities: { 1: { a: 2 }, 4: { a: 5 } },
    revision: 2,
  };
  expect(result.current.draft).toEqual(replacement);
  expect(load(true).slots.guest[0]).toMatchObject({ ...replacement, editedAt: expect.any(Number) });
  await act(async () => result.current.message.removed.undo());
  expect(result.current.draft).toEqual({ ...initial, revision: 3 });
  expect(result.current.message).toBeUndefined();
  expect(load(true).slots.guest[0]).toMatchObject({
    ...initial,
    revision: 3,
    editedAt: expect.any(Number),
  });
  expect(request).toHaveBeenCalledOnce();
});

test('old drafts recover alternatives without taking the new default or writing until a switch', async () => {
  const draft = { ...initial, wheel: legacy };
  const request = vi
    .fn()
    .mockResolvedValueOnce({ ...target, alternatives })
    .mockResolvedValueOnce(target);
  const { result, choose, session } = await openDraft(draft, request, false);
  expect(result.current.picker).toBeUndefined();
  expect(request).not.toHaveBeenCalled();
  session({ generation: 1, granted: true });
  await waitFor(() => expect(result.current.picker?.options).toEqual(alternatives));
  expect(request).toHaveBeenCalledExactlyOnceWith('wheels/current/', undefined, 'GET', {
    version: 'v2',
  });
  expect(load().slots.guest[0]).toEqual(draft);
  await act(() => choose());
  expect(result.current.draft.wheel).toEqual({ ...target, alternatives });
});

test('a later choice wins and a fully compatible wheel leaves no notice', async () => {
  const pending = Promise.withResolvers();
  const request = vi.fn().mockReturnValueOnce(pending.promise).mockResolvedValueOnce(next);
  const { result, choose } = await openDraft(initial, request);
  const first = choose();
  await act(() => choose(2));
  await act(async () => {
    pending.resolve(target);
    await first;
  });
  expect(result.current.draft.wheel).toEqual({ ...next, alternatives });
  expect(result.current.draft.picks).toEqual(initial.picks);
  expect(result.current.draft.intensities).toEqual(initial.intensities);
  expect(result.current.message).toBeUndefined();
});

test('rejects unavailable options and leaves the original intact after failed or misdirected reads', async () => {
  const request = vi.fn().mockRejectedValueOnce(Error('Offline')).mockResolvedValueOnce(next);
  const { result, choose } = await openDraft(initial, request);
  await act(() => result.current.picker.choose({ id: 4, key: 'premium', style: 'brush' }));
  await act(() => choose(0));
  expect(request).not.toHaveBeenCalled();

  for (let attempt = 0; attempt < 2; attempt++) {
    await act(() => choose());
    expect(result.current.message.removed).toBeUndefined();
    expect(result.current.draft).toEqual(initial);
    expect(load().slots.guest[0]).toEqual(initial);
    act(() => result.current.message.dismiss());
  }
});

test.each(['edit', 'save', 'flag off', 'grant revoked', 'new session', 'unmount'])(
  'ignores a stale read after %s',
  async (event) => {
    const pending = Promise.withResolvers();
    const { result, choose, session, unmount } = await openDraft(
      initial,
      vi.fn().mockReturnValue(pending.promise),
    );
    const reading = choose();

    if (event === 'edit') await act(() => result.current.edit((d) => ({ ...d, notes: 'Edited' })));

    if (event === 'save') {
      await act(() => result.current.edit((d) => ({ ...d, pending: submission(d) })));
    }

    if (event === 'flag off') session(undefined);

    if (event === 'grant revoked') session({ generation: 1, granted: false });

    if (event === 'new session') session({ generation: 2, granted: false });

    if (event === 'unmount') unmount();

    const before = load().slots.guest[0];
    await act(async () => {
      pending.resolve(target);
      await reading;
    });
    expect(load().slots.guest[0]).toEqual(before);
    expect(before.wheel).toEqual(original);

    if (event === 'save' || event === 'flag off') expect(result.current.picker).toBeUndefined();
  },
);

test('a pending retry offers neither a picker nor a legacy menu request', async () => {
  const pending = { ...initial, wheel: legacy, pending: submission(initial) };
  const { result, request } = await openDraft(pending);
  expect(result.current.picker).toBeUndefined();
  expect(request).not.toHaveBeenCalled();
  expect(load().slots.guest[0]).toEqual(pending);
});

test('revoking the flag invalidates existing picker and undo handlers', async () => {
  const { result, choose, request, session } = await openDraft();
  await act(() => choose());
  const { picker, message } = result.current;
  session(undefined);
  expect(result.current.picker).toBeUndefined();
  expect(result.current.message).toBeUndefined();
  await act(async () => {
    message.removed.undo();
    await picker.choose(picker.options[2]);
  });
  expect(request).toHaveBeenCalledOnce();
  expect(load().slots.guest[0].wheel).toEqual({ ...target, alternatives });
});

test('an edit expires undo and a stale undo handler cannot overwrite that edit', async () => {
  const { result, choose } = await openDraft();
  await act(() => choose());
  const { undo } = result.current.message.removed;
  await act(() => result.current.edit((d) => ({ ...d, notes: 'Changed' })));
  expect(result.current.message).toBeUndefined();
  await act(async () => undo());
  expect(result.current.draft.notes).toBe('Changed');
  expect(load().slots.guest[0].wheel).toEqual({ ...target, alternatives });
});

test('a concurrent form edit while the storage lock is held wins over a switch', async () => {
  const { result, choose, lock } = await openDraft();
  const blocked = Promise.withResolvers();
  lock.mockImplementationOnce((name, work) => blocked.promise.then(work));
  const reading = choose();
  await waitFor(() => expect(lock).toHaveBeenCalledTimes(2));
  expect(result.current.draft).toEqual(initial);
  await act(async () => {
    const editing = result.current.edit((d) => ({ ...d, notes: 'Change while waiting' }));
    blocked.resolve();
    await Promise.all([reading, editing]);
  });
  const saved = load().slots.guest[0];
  expect(saved.notes).toBe('Change while waiting');
  expect(saved.wheel).toEqual(original);
  expect(saved.picks).toEqual(initial.picks);
  expect(result.current.message).toBeUndefined();
});

test('a stale storage revision from another tab never publishes or persists the replacement', async () => {
  const { result, choose } = await openDraft();
  const newer = { ...initial, notes: 'Another tab', revision: 2 };
  write({ schema: 4, slots: { guest: [newer] } });
  await act(() => choose());
  expect(result.current.draft).toEqual(initial);
  expect(load().slots.guest[0]).toEqual(newer);
  expect(result.current.message).toBeUndefined();
});

test('a quota error keeps both the rendered edition and the next edit on the original wheel', async () => {
  const { result, choose } = await openDraft();
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw Error('Quota');
  });
  await act(() => choose());
  expect(result.current.draft).toEqual(initial);
  expect(result.current.message).toBeUndefined();
  await act(() => result.current.edit((draft) => ({ ...draft, notes: 'Retry' })));
  expect(load().slots.guest[0]).toMatchObject({
    wheel: original,
    picks: initial.picks,
    notes: 'Retry',
  });
});

test('opening the picker refreshes the menu but preserves a hidden current edition', async () => {
  const request = vi
    .fn()
    .mockResolvedValue({ ...target, alternatives: [alternatives[1]], previews: [] });
  const { result } = await openDraft(initial, request);
  await act(async () => {
    expect(await result.current.picker.refresh()).toBe(true);
  });
  expect(result.current.picker.options).toEqual([alternatives[1]]);
  expect(result.current.picker.previews).toEqual([]);
  expect(result.current.draft).toEqual(initial);
  expect(load().slots.guest[0]).toEqual(initial);
  await act(() => result.current.picker.choose(alternatives[2]));
  expect(request).toHaveBeenCalledTimes(1);
});

test('a failed availability refresh cannot reopen a stale picker or change a draft', async () => {
  const { result } = await openDraft(initial, vi.fn().mockRejectedValue(new Error('offline')));
  await act(async () => {
    expect(await result.current.picker.refresh()).toBe(false);
  });
  expect(result.current.draft).toEqual(initial);
  expect(result.current.message.removed).toBeUndefined();
});

test('refresh the two menu groups without writing to the draft', async () => {
  const updated = {
    ...original,
    alternatives: [alternatives[2], alternatives[0], alternatives[1]],
    previews: ['ripple', 'brush'],
    premium_order: ['ripple', 'lotus', 'brush', 'minimal'],
  };
  const { result, lock } = await openDraft(initial, vi.fn().mockResolvedValue(updated));
  lock.mockClear();
  const before = localStorage.getItem('tea.drafts');
  await act(async () => {
    expect(await result.current.picker.refresh()).toBe(true);
  });
  expect(result.current.picker.options).toEqual(updated.alternatives);
  expect(result.current.picker.premiumOrder).toEqual(updated.premium_order);
  expect(result.current.draft).toEqual(initial);
  expect(localStorage.getItem('tea.drafts')).toBe(before);
  expect(lock).not.toHaveBeenCalled();
});
