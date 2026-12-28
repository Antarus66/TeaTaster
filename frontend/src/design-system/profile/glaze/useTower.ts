import { useLayoutEffect, useRef, useState } from 'react';
import type { CreateTower, Glaze, Tower } from '@/design-system/profile/glaze/contract';
import { well } from '@/design-system/profile/glaze/pearl';
import type { Projection } from '@/design-system/profile/projection/projection';

// A late import belongs to the view that requested it, including on failure.
export function useTowerModule(requested: boolean, failed: () => void) {
  const [factory, setFactory] = useState<CreateTower>();

  useLayoutEffect(() => {
    if (!requested || factory) return;

    let current = true;
    void import('@/design-system/profile/glaze/ribbons').then(
      ({ createTower }) => {
        if (current) setFactory(() => createTower);
      },
      () => {
        if (current) failed();
      },
    );
    return () => {
      current = false;
    };
  }, [requested, factory, failed]);

  return factory;
}

// Keep one WebGL context through the lift, camera movements and reverse lift.
export function useTowerLayer(
  factory: CreateTower | undefined,
  frame: Projection | undefined,
  glaze: Glaze | undefined,
  failed: () => void,
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<Tower | null>(null);
  const active = Boolean(factory && glaze && frame?.lift);

  useLayoutEffect(() => {
    if (!active || !factory || !canvas.current) return;

    let live = true;
    const fail = () => {
      if (live) failed();
    };
    try {
      renderer.current = factory(canvas.current, fail);
    } catch {
      fail();
    }

    return () => {
      live = false;
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, [active, factory, failed]);

  useLayoutEffect(() => {
    if (!frame?.width || !frame.height || !glaze || !renderer.current) return;

    try {
      renderer.current.draw(frame, glaze, well(glaze, 704));
    } catch {
      failed();
    }
  }, [frame, glaze, failed]);

  return canvas;
}
