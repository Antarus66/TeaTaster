import React from 'react';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { problemExample } from '#verification/openapi/cases/problems.mjs';
import { Failure } from '@/shared/http';
import { DraftContext } from '@/features/tasting/hooks/useDraft';
import { useTeaOptions } from '@/features/tasting/hooks/useTeaOptions';
import { useSaveSubmission } from '@/features/tasting/components/Save/useSaveSubmission';
import { submission } from '@/features/tasting/models/draft';
import { teaCeremony } from '@stories/tasting/LiveFixture';

afterEach(cleanup);

function guardedSubmission(draft, beforeSave) {
  const request = vi
    .fn()
    .mockResolvedValueOnce({ user: { id: draft.owner } })
    .mockResolvedValueOnce({ draft_id: draft.id, id: 8 });
  const options = { request, refresh: vi.fn(), retryTeaOptions: vi.fn() };
  const edit = vi.fn(async (change) => change(draft) !== draft);
  const acknowledge = vi.fn();
  const hook = renderHook((guard) => useSaveSubmission({ ...options, beforeSave: guard }), {
    initialProps: beforeSave,
    wrapper: ({ children }) => (
      <DraftContext.Provider value={{ edit, acknowledge }}>{children}</DraftContext.Provider>
    ),
  });
  return { ...hook, request, edit, acknowledge };
}

test.each(['Save', 'Retry'])(
  '%s waits for review and requires a separate explicit submission',
  async (action) => {
    const retry = action === 'Retry';
    const pending = submission(teaCeremony);
    const draft = retry ? { ...teaCeremony, notes: 'Changed since lock', pending } : teaCeremony;
    const original = JSON.stringify(draft);
    const waiting = vi.fn(() => 'waiting');
    const { result, rerender, request, edit, acknowledge } = guardedSubmission(draft, waiting);
    await act(async () => result.current.submit(draft, false));
    expect(result.current.waiting).toBe(true);
    expect(result.current.sending).toBe(false);
    expect(waiting).toHaveBeenCalledOnce();

    const review = vi.fn(() => 'review');
    rerender(review);
    expect(result.current.waiting).toBe(false);
    expect(review).not.toHaveBeenCalled();
    await act(async () => result.current.submit(draft, false));
    expect(review).toHaveBeenCalledOnce();
    expect(result.current.error).toBe('');

    const proceed = vi.fn(() => 'proceed');
    rerender(proceed);
    expect(proceed).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    expect(edit).not.toHaveBeenCalled();
    expect(acknowledge).not.toHaveBeenCalled();
    expect(JSON.stringify(draft)).toBe(original);

    await act(async () => {
      result.current.submit(draft, false);
      result.current.submit(draft, false);
    });
    expect(proceed).toHaveBeenCalledOnce();
    expect(edit).toHaveBeenCalledTimes(retry ? 0 : 1);
    expect(request.mock.calls).toEqual([
      ['session/'],
      ['tastings/', pending, 'POST', { version: 'v2' }],
    ]);

    if (retry) expect(request.mock.calls[1][1]).toBe(draft.pending);

    expect(acknowledge).toHaveBeenCalledExactlyOnceWith(
      draft.id,
      draft.revision + (retry ? 0 : 1),
      8,
    );
  },
);

test.each(['Save', 'Retry'])('offline %s stays local before checking review', async (action) => {
  const draft =
    action === 'Retry' ? { ...teaCeremony, pending: submission(teaCeremony) } : teaCeremony;
  const review = vi.fn(() => 'review');
  const { result, request, edit } = guardedSubmission(draft, review);
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  try {
    await act(async () => result.current.submit(draft, false));
  } finally {
    online.mockRestore();
  }
  expect(result.current.error).toBe('ui.offline');
  expect(review).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
  expect(edit).not.toHaveBeenCalled();
});

test('a missing tea or invalid measurement is corrected before review', async () => {
  const review = vi.fn(() => 'review');
  const { result, request } = guardedSubmission(teaCeremony, review);
  await act(async () => result.current.submit({ ...teaCeremony, tea: undefined }, false));
  expect(result.current.missing).toBe(true);
  const invalid = { ...teaCeremony, brewing: { 1: { volume: -1 } } };
  await act(async () => result.current.submit(invalid, false));
  expect(result.current.error).toBe('ui.invalidMeasurement');
  expect(review).not.toHaveBeenCalled();
  expect(request).not.toHaveBeenCalled();
});

test.each([
  [400, 'ui.invalidData'],
  [403, ''],
  [409, 'ui.conflict'],
])('save rejection %i retains its recovery action', async (status, message) => {
  const draft = { ...teaCeremony, pending: submission(teaCeremony) };
  const request = vi
    .fn()
    .mockResolvedValueOnce({ user: { id: draft.owner } })
    .mockRejectedValueOnce(
      new Failure(status, 'rejected', problemExample('POST', '/api/v2/tastings/', status).valid[0]),
    );
  const options = { request, refresh: vi.fn(), retryTeaOptions: vi.fn() };
  const state = { edit: vi.fn(), acknowledge: vi.fn() };
  const { result } = renderHook(() => useSaveSubmission(options), {
    wrapper: ({ children }) => (
      <DraftContext.Provider value={state}>{children}</DraftContext.Provider>
    ),
  });
  await act(async () => result.current.submit(draft, false));
  expect(result.current.error).toBe(message);
  expect(state.acknowledge).not.toHaveBeenCalled();
  expect(options.refresh).toHaveBeenCalledTimes(status === 403 ? 1 : 0);
  expect(options.retryTeaOptions).toHaveBeenCalledTimes(status === 400 ? 1 : 0);
  expect(state.edit).toHaveBeenCalledTimes(status === 400 ? 1 : 0);

  if (status === 400) {
    const [release] = state.edit.mock.calls[0];
    expect(release(draft).pending).toBeUndefined();
    expect(release({ ...draft, revision: draft.revision + 1 }).pending).toBe(draft.pending);
  }
});

test.each(['session', 'unrecognized response'])(
  'a 400 from %s cannot unlock an uncertain save',
  async (failure) => {
    const draft = { ...teaCeremony, pending: submission(teaCeremony) };
    const request = vi.fn();

    if (failure !== 'session') request.mockResolvedValueOnce({ user: { id: draft.owner } });

    request.mockRejectedValueOnce(new Failure(400, 'Unknown'));
    const options = { request, refresh: vi.fn(), retryTeaOptions: vi.fn() };
    const state = { edit: vi.fn(), acknowledge: vi.fn() };
    const { result } = renderHook(() => useSaveSubmission(options), {
      wrapper: ({ children }) => (
        <DraftContext.Provider value={state}>{children}</DraftContext.Provider>
      ),
    });
    await act(async () => result.current.submit(draft, false));
    expect(result.current.error).toBe('ui.uncertain');
    expect(request).toHaveBeenCalledTimes(failure === 'session' ? 1 : 2);
    expect(state.edit).not.toHaveBeenCalled();
    expect(state.acknowledge).not.toHaveBeenCalled();
  },
);

test('tea options read all cursor pages, normalize optional fields and preserve type choices', async () => {
  const tea = { id: 1, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
  const next = { ...tea, id: 2, year: 2025, producer: 'Garden' };
  const types = [{ id: 2, name: 'Green' }];
  const request = vi
    .fn()
    .mockResolvedValueOnce({ results: [tea], next: 'next/+' })
    .mockResolvedValueOnce(types)
    .mockResolvedValueOnce({ results: [next], next: null });
  const { result } = renderHook(() => useTeaOptions('owner', 0, request));
  await waitFor(() => expect(result.current.loaded).toBe(true));
  expect(request.mock.calls).toEqual([['teas/'], ['tea-types/'], ['teas/?cursor=next%2F%2B']]);
  expect(result.current.teas).toEqual([{ ...tea, year: null, producer: '' }, next]);
  expect(result.current.types).toEqual(types);
});

test('an obsolete tea load cannot follow its cursor', async () => {
  const pending = Promise.withResolvers();
  const request = vi.fn().mockReturnValueOnce(pending.promise).mockResolvedValueOnce([]);
  const { unmount } = renderHook(() => useTeaOptions('owner', 0, request));
  unmount();
  await act(async () => pending.resolve({ results: [{ id: 1 }], next: 'stale' }));
  expect(request).toHaveBeenCalledTimes(2);
});
