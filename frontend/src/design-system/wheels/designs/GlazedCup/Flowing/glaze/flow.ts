import { areaRadial, curveBasis } from 'd3';
import type { Section } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';

const { PI, sin, cos } = Math;
const radians = PI / 180;

// Both pigments sample the same edge. Change the wavelength and phase along
// the radius so the glaze meanders without repeating around the bowl.
function drift(edge: number, radius: number, compact: boolean) {
  const phase = edge * radians;
  const tide = radius * 0.085 + 11 * phase + 0.91 * sin(radius * 0.049 - 4 * phase);
  const wave =
    0.72 * sin(tide) +
    0.29 * cos(0.152 * radius + 8 * phase) +
    0.12 * sin(0.24 * radius - 7 * phase);
  const amplitude = Math.min(radius * 0.033, compact ? 9.5 : 8);
  return (wave * amplitude) / radius;
}

export function flowingWash(
  parts: Section[],
  index: number,
  from: number,
  to: number,
  compact: boolean,
) {
  const { angle, span } = parts[index];
  const half = (span * radians) / 2;
  const steps = Math.ceil((to - from) / 3);
  const radii = Array.from({ length: steps + 1 }, (_, step) => from + ((to - from) * step) / steps);
  // Only internal edges move. Leave the margins next to the white glaze clear.
  const path = areaRadial<number>()
    .radius((r) => r)
    .startAngle((r) => -half + (index === 0 ? 0 : drift(angle - span / 2, r, compact)))
    .endAngle((r) => half + (index === parts.length - 1 ? 0 : drift(angle + span / 2, r, compact)))
    .curve(curveBasis);
  return path(radii) ?? '';
}
