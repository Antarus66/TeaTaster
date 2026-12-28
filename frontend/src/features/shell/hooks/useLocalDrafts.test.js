import { renderHook, cleanup } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { useLocalDrafts } from '@/features/shell/hooks/useLocalDrafts';

const { useDraft, useSession, preference } = vi.hoisted(() => ({
  useDraft: vi.fn(),
  useSession: vi.fn(),
  preference: vi.fn(),
}));

vi.mock('@/features/tasting', () => ({ useDraft, preference }));
vi.mock('@/features/account', () => ({ useSession }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

test('the draft binding distinguishes session and local recovery from verified empty state', () => {
  const refresh = vi.fn();
  const retryStorage = vi.fn();
  useSession.mockReturnValue({ failed: true, refresh });
  useDraft.mockReturnValue({ ready: false });
  const { result, rerender } = renderHook(useLocalDrafts);
  expect(result.current.draft).toBe('unavailable');
  result.current.retry();
  expect(refresh).toHaveBeenCalledOnce();
  useSession.mockReturnValue({ user: null });
  rerender();
  expect(result.current.draft).toBe('loading');
  useDraft.mockReturnValue({ ready: false, retryStorage });
  rerender();
  expect(result.current.draft).toBe('unavailable');
  result.current.retry();
  expect(retryStorage).toHaveBeenCalledOnce();
  useDraft.mockReturnValue({ ready: true });
  rerender();
  expect(result.current.draft).toBe('empty');
  expect(result.current.onExit).toBeUndefined();
});

test('the owner binding captures the expected draft and blocks an unconfirmed save or account change', async () => {
  const clear = vi.fn();
  const draft = { id: 'mist', revision: 3, owner: 'first' };
  useSession.mockReturnValue({ user: { id: 'first' } });
  useDraft.mockReturnValue({ ready: true, draft, clear });
  const { result, rerender } = renderHook(useLocalDrafts);
  expect(result.current.draft).toBe('available');
  await result.current.onExit(true);
  expect(preference).toHaveBeenCalledExactlyOnceWith('first', true);
  await result.current.clear();
  expect(clear.mock.calls[0][0]).toBe(draft);
  useDraft.mockReturnValue({ ready: true, draft: { ...draft, pending: {} }, clear });
  rerender();
  expect(result.current.draft).toBe('pending');
  await expect(result.current.clear()).rejects.toThrow();
  useSession.mockReturnValue({ user: { id: 'second' } });
  rerender();
  expect(result.current.draft).toBe('loading');
  expect(result.current.onExit).toBeUndefined();
  await expect(result.current.clear()).rejects.toThrow();
  expect(clear).toHaveBeenCalledOnce();
});

test('a guest retains access offline and a handoff conflict stays unresolved', () => {
  vi.stubGlobal('navigator', { onLine: false });
  useSession.mockReturnValue({ user: null, failed: true });
  useDraft.mockReturnValue({ ready: true, draft: { owner: 'guest', id: 'mist', revision: 1 } });
  const { result, rerender } = renderHook(useLocalDrafts);
  expect(result.current.draft).toBe('available');
  expect(result.current.onExit).toBeUndefined();
  useSession.mockReturnValue({ user: { id: 'member' } });
  useDraft.mockReturnValue({ ready: true, choosing: true });
  rerender();
  expect(result.current.draft).toBe('loading');
  expect(result.current.onExit).toBeUndefined();
});
