import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useTowerModule } from '@/design-system/profile/glaze/useTower';

const load = vi.hoisted(() => vi.fn());
vi.mock('@/design-system/profile/glaze/ribbons', async () => load());

afterEach(cleanup);

test('the 2D plan never loads the tower and an interrupted request cannot replace it', async () => {
  const failed = vi.fn();
  const deferred = Promise.withResolvers<{ createTower: () => void }>();
  load.mockReturnValueOnce(deferred.promise);
  const { result, rerender } = renderHook((request: boolean) => useTowerModule(request, failed), {
    initialProps: false,
  });
  expect(load).not.toHaveBeenCalled();
  rerender(true);
  await waitFor(() => expect(load).toHaveBeenCalledOnce());
  rerender(false);
  const createTower = vi.fn();
  await act(async () => deferred.resolve({ createTower }));
  expect(result.current).toBeUndefined();
  expect(failed).not.toHaveBeenCalled();
  rerender(true);
  await waitFor(() => expect(result.current).toBe(createTower));
  expect(createTower).not.toHaveBeenCalled();
});
