import { useLayoutEffect, useRef, useState } from 'react';
import { sampleProjectionTime } from '@/design-system/organisms/SampleWheel/SampleWheel';
import type { View } from '@/shared/types/profile';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export const views = ['wheel', 'profile', 'tower'] as const;

const reducedMotion = '(prefers-reduced-motion: reduce)';

function stickyTop(panel: HTMLElement) {
  return Number.parseFloat(getComputedStyle(panel).top) || 0;
}

export type GuestPose = View;

export function useJourney(initialPose: GuestPose) {
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const travel = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<number>(views.indexOf(initialPose));

  function jump(index: number, instant = false) {
    const element = track.current;
    const pinned = panel.current;
    const distance = travel.current?.offsetHeight;

    if (!element || !pinned || !distance) return;

    const start = element.getBoundingClientRect().top + window.scrollY - stickyTop(pinned);
    const offset = (distance * index) / 2;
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
      setPosition(motion.matches ? Math.round(progress) : progress);
    }

    if (initialPose !== 'wheel') {
      jump(views.indexOf(initialPose), true);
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
    jump,
    index: Math.round(position),
    time: sampleProjectionTime(position),
  };
}
