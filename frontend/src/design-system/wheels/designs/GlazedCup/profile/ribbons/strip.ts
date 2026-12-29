import type { Pair } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import type { Vertex } from '@/shared/models/profile';

// Shared with the lightweight gallery. The strip spans u, and v follows the infusion interval.
export function stripPoint({ from, to }: Pair, u: number, v: number): Vertex {
  const swell = Math.sin(Math.PI * v);
  const t = v * v * (3 - 2 * v);
  const radius = from.radius + (to.radius - from.radius) * t;
  const angle = from.angle + 0.125 * swell ** 2 * Math.sin(3 * from.angle + from.y / 120);
  const across = (u - 0.5) * (7 + 34 * swell ** 1.6);
  const twist = angle + 0.55 * Math.sin(2 * Math.PI * v + from.angle) + (u - 0.5) * 0.46;
  const end = v === 0 ? from : v === 1 ? to : undefined;

  return {
    x: (end?.x ?? radius * Math.sin(angle)) + across * Math.cos(twist),
    y: end?.y ?? from.y + (to.y - from.y) * v,
    z: (end?.z ?? -radius * Math.cos(angle)) + across * Math.sin(twist),
  };
}
