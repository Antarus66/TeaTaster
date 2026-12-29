import { useMotion } from '@/design-system/organisms/ProfileScene/useMotion';
import { stops } from '@/design-system/profile/projection/projection';
import { glazedCup } from '@stories/profile/glazedCup';
import { profileState } from '@stories/profile/profileFixtures';
import type { View } from '@/shared/types/profile';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { useTowerModule } from '@/design-system/wheels/designs/GlazedCup/profile/useTower';

const load = vi.hoisted(() => vi.fn());
vi.mock('@/design-system/wheels/designs/GlazedCup/profile/ribbons', async () => load());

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

test.each(['wheel', 'profile'] as const)(
  'a cold import retains the %s pose until the tower is available',
  (start) => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, removeEventListener: vi.fn() }));
    try {
      const onRest = vi.fn();
      const props = { data: glazedCup, onRest, dispatch: vi.fn() };
      const { result, rerender } = renderHook(
        ({ view, waiting }: { view: View; waiting: boolean }) =>
          useMotion({ ...props, state: { ...profileState, view } }, false, waiting),
        { initialProps: { view: start as View, waiting: false } },
      );

      if (start === 'profile') act(() => result.current.zoomTo(1.7));

      const { time, zoom } = result.current;
      onRest.mockClear();
      rerender({ view: 'tower', waiting: true });
      expect(result.current).toMatchObject({ time, zoom, moving: true });
      expect(onRest).not.toHaveBeenCalled();
      rerender({ view: 'tower', waiting: false });
      expect(result.current).toMatchObject({ time: stops.tower, zoom: 1, moving: false });
      expect(onRest).toHaveBeenCalledWith('tower');
    } finally {
      vi.unstubAllGlobals();
    }
  },
);
