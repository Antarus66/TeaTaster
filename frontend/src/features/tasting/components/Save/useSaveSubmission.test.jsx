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
