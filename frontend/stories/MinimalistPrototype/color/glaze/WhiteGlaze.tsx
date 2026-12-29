import { areaRadial, curveBasis } from 'd3';
import { memo, useId } from 'react';
import { positions, rotate, subdivide, type Position } from '@stories/MinimalistPrototype/model';
import { baseHighlight } from '@stories/MinimalistPrototype/color/glaze/surface';

type BowlSize = { rim: number; well: number; compact: boolean };
type GlazeProps = BowlSize & { familiesOnly: boolean; overview: boolean; layout?: Position[] };
type Sample = { radius: number; angle: number; halfWidth: number };
type Seam = { angle: number; family: boolean; drift: number };

const cream = '#fffdf6';
const { PI, sin, cos } = Math;
const seams = positions('notes').flatMap((position) =>
  subdivide(position).map((part, i): Seam => {
    const angle = part.angle - part.span / 2;
    const side = angle <= position.angle ? -1 : 1;
    const nearest = position.angle + (side * position.span) / 2;
    return { angle, family: i === 0, drift: ((nearest - angle) * PI) / 180 };
  }),
);
const familyEdges = seams.filter((seam) => seam.family);

const ribbon = areaRadial<Sample>()
  .radius((p) => p.radius)
  .startAngle((p) => p.angle - p.halfWidth)
  .endAngle((p) => p.angle + p.halfWidth)
  .curve(curveBasis);

// Follow the actual note edges until the inscriptions end. Below them the
// white slip broadens, turns with the ink and draws out to a fine point.
function trace({ rim, well, compact }: BowlSize, { angle, family, drift }: Seam, base?: number) {
  const phase = (angle * PI) / 180;
  const short = compact && !family;
  const tip = short ? rim - 47 : well * ((family ? 0.41 : 0.55) + 0.065 * cos(5 * phase));
  const width = compact ? (family ? 3.8 : 2.7) : family ? 2.65 : 1.65;
  const count = Math.ceil((rim - tip) / 3);
  const samples = Array.from({ length: count + 1 }, (_, step) => {
    const radius = rim - (rim - tip) * (step / count);
    // Keep both ends aligned with the group ticks in the detail view.
    const depth = 1.18 * Math.max(0, 1 - radius / (base ?? well));
    // The wider fruit family has six groups. Limit the sideways pull there
    // so the streams keep turning in the same direction.
    const pull = Math.min(1, depth / 0.42);
    const join = Math.max(-0.2, Math.min(0.13, drift)) * pull ** 2 * (3 - 2 * pull);
    const flow = phase + join;
    const current = 3.4 + 0.4 * sin(3 * flow) + 0.16 * cos(7 * flow);
    // At the reflection the white slip changes from radial to circular.
    // Start the bend with zero angular speed so it flows out of the divider.
    const turn = base
      ? current * (Math.hypot(depth, 0.18) - 0.18) * (0.53 + 0.51 * depth)
      : current * depth ** 2;
    const wave = 0.28 * sin(radius * 0.082 + 11 * phase) + 0.14 * cos(radius * 0.19 - 3 * phase);
    const taper = Math.min(1, (radius - tip) / (short ? 45 : 70));
    const weight = width * (1 + 0.14 * sin(0.12 * radius + 7 * phase) + 3.8 * depth);
    return {
      radius,
      angle: wave / radius - turn + join,
      halfWidth: (weight * taper) / (2 * radius),
    };
  });
  return ribbon(samples) ?? '';
}

export const WhiteGlaze = memo(function WhiteGlaze(size: GlazeProps) {
  const id = useId();
  const base =
    size.familiesOnly && size.overview
      ? size.well + (size.rim - size.well) * baseHighlight
      : undefined;
  const edges =
    size.layout?.map(({ angle, span }) => ({
      angle: angle - span / 2,
      family: true,
      drift: 0,
    })) ?? (size.familiesOnly ? familyEdges : seams);
  const lines = edges.map((seam) => (
    <path
      key={seam.angle}
      transform={rotate(seam.angle)}
      d={trace(size, seam, base)}
      strokeWidth={size.compact ? 4 : 3.6}
      opacity={seam.family ? 1 : 0.88}
    />
  ));
  const paint = 'url(#' + id + ')';
  return (
    <g>
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={base ?? size.well}>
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
      <g fill={paint} stroke={paint} strokeOpacity="0.18" strokeLinejoin="round">
        {lines}
      </g>
    </g>
  );
});
