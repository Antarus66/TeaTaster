import { areaRadial, curveBasis } from 'd3';
import { useId } from 'react';
import { whiteGlaze as cream } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import type { Layout } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';

type Sample = { radius: number; angle: number; halfWidth: number };
const { PI, sin, cos } = Math;

const ribbon = areaRadial<Sample>()
  .radius((p) => p.radius)
  .startAngle((p) => p.angle - p.halfWidth)
  .endAngle((p) => p.angle + p.halfWidth)
  .curve(curveBasis);

// Follow the actual note edges until the inscriptions end. Below them the
// white slip broadens, turns with the ink and draws out to a fine point.

function trace({ rim, well, compact }: Layout, angle: number, base?: number) {
  const phase = (angle * PI) / 180;
  const tip = well * (0.41 + 0.065 * cos(5 * phase));
  const width = compact ? 3.8 : 2.65;
  const count = Math.ceil((rim - tip) / 3);
  const current = 3.4 + 0.4 * sin(3 * phase) + 0.16 * cos(7 * phase);
  const samples = Array.from({ length: count + 1 }, (_, step) => {
    const radius = rim - (rim - tip) * (step / count);
    const depth = 1.18 * Math.max(0, 1 - radius / (base ?? well));
    // Begin bending at the cup reflection with zero angular speed.
    const turn = base
      ? current * (Math.hypot(depth, 0.18) - 0.18) * (0.53 + 0.51 * depth)
      : current * depth ** 2;
    const wave = 0.28 * sin(radius * 0.082 + 11 * phase) + 0.14 * cos(radius * 0.19 - 3 * phase);
    const taper = Math.min(1, (radius - tip) / 70);
    const weight = width * (1 + 0.14 * sin(0.12 * radius + 7 * phase) + 3.8 * depth);
    return {
      radius,
      angle: wave / radius - turn,
      halfWidth: (weight * taper) / (2 * radius),
    };
  });
  return ribbon(samples) ?? '';
}

export function WhiteGlaze({ layout, base }: { layout: Layout; base?: number }) {
  const id = useId();
  const lines = layout.families.map(({ family, angle, span }) => {
    const edge = angle - span / 2;
    return (
      <path
        key={family.id}
        transform={`rotate(${edge})`}
        d={trace(layout, edge, base)}
        strokeWidth={layout.compact ? 4 : 3.6}
      />
    );
  });
  const paint = 'url(#' + id + ')';
  return (
    <g>
      <defs>
        <radialGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="0"
          r={base ?? layout.well}
        >
          <stop offset="0.4" stopColor={cream} stopOpacity="0" />
          <stop offset="0.72" stopColor={cream} stopOpacity="0.27" />
          <stop offset="1" stopColor={cream} stopOpacity="0.96" />
        </radialGradient>
      </defs>
      {base && (
        <g fill="none" stroke={cream}>
          <circle r={base} strokeWidth={11} opacity="0.06" />
          <circle r={base} strokeWidth={5} opacity="0.10" />
          <circle r={base} strokeWidth={2} opacity="0.19" />
        </g>
      )}
      <g
        fill={paint}
        stroke={paint}
        strokeOpacity="0.18"
        strokeLinejoin="round"
        data-family-glaze=""
      >
        {lines}
      </g>
    </g>
  );
}
