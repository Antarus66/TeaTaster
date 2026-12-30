import { useLayoutEffect, useRef, useState } from 'react';
import { sampleProjectionTime } from '@/design-system/organisms/SampleWheel/SampleWheel';
import type { View } from '@/shared/types/profile';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export const views = ['wheel', 'profile', 'tower'] as const;

const turnRadians = (75 * Math.PI) / 180;
// The browser rounds scroll targets to device pixels. Keep both landing angles exact.
function orbitProgress(offset: number, length: number) {
  if (offset <= 1) return 0;

  if (offset >= length - 1) return 1;

  return offset / length;
}

const reducedMotion = '(prefers-reduced-motion: reduce)';

function stickyTop(panel: HTMLElement) {
  return Number.parseFloat(getComputedStyle(panel).top) || 0;
}

export type GuestPose = View | 'turned';

export function useJourney(initialPose: GuestPose) {
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const travel = useRef<HTMLDivElement>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<number>(
    initialPose === 'turned' ? 2 : views.indexOf(initialPose),
  );
  const [turn, setTurn] = useState<number>();

  function jump(index: number, instant = false) {
    const element = track.current;
    const pinned = panel.current;
    const distance = travel.current?.offsetHeight;

    if (!element || !pinned || !distance) return;

    const start = element.getBoundingClientRect().top + window.scrollY - stickyTop(pinned);
    const offset =
      index === 3 ? distance + (orbit.current?.offsetHeight ?? 0) : (distance * index) / 2;
    const reduced = matchMedia(reducedMotion).matches;
    window.scrollTo({ top: start + offset, behavior: instant || reduced ? 'instant' : 'smooth' });
  }

  useLayoutEffect(() => {
    const element = track.current;
    const pinned = panel.current;
    const stages = travel.current;

    if (!element || !pinned || !stages) return;

    const motion = matchMedia(reducedMotion);
    function measure() {
      if (!element || !pinned || !stages) return;

      const distance = stages.offsetHeight;
      const offset = stickyTop(pinned) - element.getBoundingClientRect().top;
      const progress = 2 * clamp(offset / distance);
      const extra = orbit.current?.offsetHeight;
      setPosition(motion.matches ? Math.round(progress) : progress);
      setTurn(extra && !motion.matches ? orbitProgress(offset - distance, extra) : undefined);
    }

    if (initialPose !== 'wheel') {
      jump(initialPose === 'turned' ? 3 : views.indexOf(initialPose), true);
    }

    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    motion.addEventListener('change', measure);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      motion.removeEventListener('change', measure);
    };
  }, [initialPose]);
  return {
    track,
    panel,
    travel,
    orbit,
    jump,
    index: Math.round(position),
    time: sampleProjectionTime(position),
    angle: (turn ?? 0) * turnRadians,
    canTurn: turn !== undefined && turn < 1,
  };
}
