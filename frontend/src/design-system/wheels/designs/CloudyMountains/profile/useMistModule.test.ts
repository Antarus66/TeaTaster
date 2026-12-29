import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useMistModule } from '@/design-system/wheels/designs/CloudyMountains/profile/useMistModule';
import {
  loadRelief,
  type CreateRelief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/draw';

vi.mock('@/design-system/wheels/designs/CloudyMountains/profile/draw', () => ({
  loadRelief: vi.fn(),
}));

it('loads only on demand, ignores stale imports and retries after a failed lift', async () => {
  const failed = vi.fn();
  const create = vi.fn<CreateRelief>();
  let finish: (value: CreateRelief) => void = () => {};
  const delayed = new Promise<CreateRelief>((resolve) => {
    finish = resolve;
  });
  vi.mocked(loadRelief)
    .mockReturnValueOnce(delayed)
    .mockRejectedValueOnce(Error('offline'))
    .mockResolvedValueOnce(create);
  const { result, rerender, unmount } = renderHook(
    (active: boolean) => useMistModule(active, failed),
    { initialProps: false },
  );
  expect(loadRelief).not.toHaveBeenCalled();
  rerender(true);
  rerender(false);
  await act(async () => finish(create));
  expect(result.current).toBeUndefined();
  expect(failed).not.toHaveBeenCalled();
  await act(async () => rerender(true));
  expect(failed).toHaveBeenCalledOnce();
  rerender(false);
  await act(async () => rerender(true));
  expect(result.current).toBe(create);
  rerender(false);
  expect(result.current).toBe(create);
  unmount();
});
