import { series, soot } from '@/design-system/wheels/rendering/Illustrated/art/geometry';
import {
  blue,
  cream,
  vermilion,
} from '@/design-system/wheels/designs/RipplePools/profile/pigments';

export function Boat() {
  const wakes = series(14).map((i) => (
    <ellipse
      key={i}
      cy="3"
      rx={45 + 10 * i}
      ry={5 + 4.7 * i}
      fill="none"
      stroke={i % 2 ? cream : blue}
      strokeWidth={i % 4 ? 1.2 : 2.4}
      opacity={1 - 0.055 * i}
    />
  ));
  return (
    <g transform="translate(22 156)">
      {wakes}
      <path d="M-51 -6Q-12 2 56-10L43 0Q15 6-37 3Z" fill={soot} />
      <path d="M-10-4V-84M-10-73L-40-8" stroke={soot} strokeWidth="2" />
      <path
        d="M-8 -79Q21 -55 29 -15L-8-10Z"
        fill="var(--tt-wheel-highlight)"
        stroke={soot}
        strokeWidth="2.2"
      />
      <path d="M-8-64L7-59M-8-51L15-47M-8-38L21-36M-8-25L25-25" stroke={soot} strokeWidth="1.5" />
      <path d="M-10-84l-19 -3 19 -4Z" fill={vermilion} />
    </g>
  );
}
