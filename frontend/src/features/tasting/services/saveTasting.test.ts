import { expect, test, vi } from 'vitest';

import { submission, type Draft } from '@/features/tasting/models/draft';

import { saveTasting } from '@/features/tasting/services/saveTasting';

const draft: Draft = {
  owner: 'owner',
  id: 'local',
  revision: 4,
  tea: 12,
  started: '2026-03-01T10:00:00Z',
  tracking: true,
  picks: { jasmine: [1] },
  current: 1,
  wheel: { id: 3, revision: 2, published: '2026-01-01', root: { color: '', children: [] } },
};

const pending = submission(draft);

function operations(current = draft) {
  return {
    request: vi.fn().mockResolvedValueOnce({ user: { id: 'owner' } }),
    edit: vi.fn(async (change: (value: Draft) => Draft) => change(current) !== current),
    refresh: vi.fn(),
    acknowledge: vi.fn(),
  };
}

test('a later revision cannot acquire the pending payload or post an old selection', async () => {
  const actions = operations({ ...draft, revision: 5 });
  expect(await saveTasting(draft, actions)).toBe('changed');
  expect(actions.request).not.toHaveBeenCalled();
  expect(actions.acknowledge).not.toHaveBeenCalled();
});

test('retry uses the persisted payload and only acknowledges its own receipt', async () => {
  const actions = operations();
  const locked = { ...draft, pending };
  actions.request.mockResolvedValueOnce({ draft_id: 'another', id: 7 });
  await expect(saveTasting(locked, actions)).rejects.toThrow('Unexpected receipt');
  expect(actions.edit).not.toHaveBeenCalled();
  expect(actions.acknowledge).not.toHaveBeenCalled();
  actions.request
    .mockResolvedValueOnce({ user: { id: 'owner' } })
    .mockResolvedValueOnce({ draft_id: 'local', id: 8 });
  expect(await saveTasting(locked, actions)).toBe('saved');
  expect(actions.request.mock.calls[1][1]).toBe(pending);
  expect(actions.request.mock.calls[3][1]).toBe(pending);
  expect(actions.acknowledge).toHaveBeenCalledExactlyOnceWith('local', 4, 8);
});

test('a different account cannot finish a pending save', async () => {
  const actions = operations();
  actions.request.mockReset().mockResolvedValueOnce({ user: { id: 'other' } });
  await expect(saveTasting({ ...draft, pending }, actions)).rejects.toThrow('Sign in again');
  expect(actions.request).toHaveBeenCalledExactlyOnceWith('session/');
  expect(actions.refresh).toHaveBeenCalledOnce();
  expect(actions.acknowledge).not.toHaveBeenCalled();
});
