import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { mix } from '@/shared/models/profile';
import type { SceneProps } from '@/shared/types/profile';

import { clamp, ease, stops } from '@/design-system/profile/projection/projection';

// One clock for both legs. Reversals start from the last committed pose, even
// before the first frame or while zoom is returning to its default.
export function useMotion(
  { state: { view }, onRest }: SceneProps,
  unavailable: boolean,
  waiting = false,
) {
  const end = waiting ? stops.profile : stops[view];
  const [pose, setPose] = useState({ time: end, zoom: 1 });
  const current = useRef(pose);
  const rest = useEffectEvent(() => onRest?.(view));

  useLayoutEffect(() => {
    current.current = pose;
  }, [pose]);

  useLayoutEffect(() => {
    // A cold 3D import must not move or reset the current wheel or zoomed plan.
    // On failure settle on the plan so a retry never animates from a lost scene.
    if (waiting && !unavailable) return;

    const from = current.current;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    const duration = Math.abs(end - from.time);
    let frame = 0;

    function finish() {
      if (frame) cancelAnimationFrame(frame);

      setPose({ time: end, zoom: 1 });

      if (!waiting) rest();

      reduced?.removeEventListener('change', finish);
    }

    function step(now: number) {
      const t = clamp((now - start) / duration);

      if (t >= 1) return finish();

      setPose({ time: mix(from.time, end, t), zoom: mix(from.zoom, 1, ease(t)) });
      frame = requestAnimationFrame(step);
    }

    if (reduced?.matches || unavailable || duration === 0) {
      finish();
    } else {
      reduced?.addEventListener('change', finish);
      frame = requestAnimationFrame(step);
    }

    return () => {
      reduced?.removeEventListener('change', finish);

      if (frame) cancelAnimationFrame(frame);
    };
  }, [end, unavailable, waiting]);

  return {
    ...pose,
    moving: waiting || pose.time !== end,
    zoomTo: (zoom: number) => setPose({ time: end, zoom }),
  };
}
