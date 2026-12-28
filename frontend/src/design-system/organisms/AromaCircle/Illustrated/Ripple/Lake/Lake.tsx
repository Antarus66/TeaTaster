import { memo, useId } from 'react';
import { Boat } from '@/design-system/organisms/AromaCircle/Illustrated/Ripple/Lake/Boat';
import { Temple } from '@/design-system/organisms/AromaCircle/Illustrated/Ripple/Lake/Temple';
import {
  polar,
  series,
  soot,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import {
  blue,
  cream,
  gold,
  jade,
  noise,
  paper,
  vermilion,
  water,
} from '@/design-system/profile/styles/ripple/pigments';

function Watercolor({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="91%" y1="22%" x2="11%" y2="84%">
      <stop stopColor={water[0]} />
      <stop offset=".33" stopColor={water[1]} />
      <stop offset=".67" stopColor={paper} />
      <stop offset="1" stopColor={water[2]} />
    </linearGradient>
  );
}

// Vary the slopes and the length of the fine cuts, keeping the engraved skyline still.
function Ridge({ layer }: { layer: number }) {
  const distant = layer < 2;
  const color = layer % 2 ? blue : jade;
  const heights = series(331).map((i) => {
    const x = (i - 165) * 2;
    const a = x + 109 * layer;
    const flank = Math.abs(x) / 280;
    const y =
      -96 +
      layer * 44 -
      66 * flank +
      36 * Math.sin(a * 0.019) +
      14 * Math.cos(a * 0.05) +
      7 * Math.sin(a * 0.131) +
      4 * Math.cos(a * 0.21) +
      noise(i + layer) * 7;
    return [x, Math.min(y, 19 + 7 * layer)];
  });
  const marks = heights.map(([x, y], i) => {
    const h = Math.min(18 + 62 * noise(i * 7), 23 + layer * 7 - y);
    return (
      <path
        key={i}
        d={`M${x} ${y}q-2 ${h * 0.3} ${-h * 0.56} ${h}`}
        strokeWidth={0.55 + noise(i) * 1.6}
        stroke={i % 5 ? blue : cream}
      />
    );
  });
  const d = 'M-330 66L' + heights.join(' ') + 'L330 66Z';
  return (
    <g>
      <path d={d} fill={paper} />
      <path d={d} fill={color} fillOpacity={0.2 + 0.136 * layer} stroke={color} strokeWidth=".86" />
      <g opacity={distant ? 0.15 : 0.37} fill="none">
        {marks}
      </g>
    </g>
  );
}

function Pine({ x, y, h }: { x: number; y: number; h: number }) {
  const boughs = series(19).map((i) => {
    const v = -100 + 4.54 * i;
    const dx = (i % 2 ? 1 : -1) * (3 + i) * (0.52 + 0.65 * noise(i + x));
    return <path key={i} d={`M0 ${v}l${dx} ${5 + 6 * noise(i)}l${-dx} -4`} strokeWidth="1.25" />;
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${h / 100})`} stroke={soot} fill={soot}>
      <path d="M-1 0L0-108L2 0Z" />
      {boughs}
    </g>
  );
}

const ridges = series(4).map((layer) => <Ridge key={layer} layer={layer} />);
const trees = series(75).map((i) => {
  const x = i % 2 ? -293 + noise(i) * 166 : 135 + noise(i) * 165;
  return (
    <Pine
      key={i}
      x={x}
      y={38 + Math.abs(x) * 0.04}
      h={(Math.abs(x) - 100) * (0.11 + noise(i * 6) * 0.52)}
    />
  );
});
const glints = series(350).map((i) => {
  const y = 42 + 260 * noise(i);
  const x = -330 + 645 * noise(i * 6);
  const sun = Math.abs(x - 79) < 23 + 0.23 * y;
  return (
    <path
      key={i}
      d={`M${x} ${y}h${7 + 48 * noise(i + 4)}`}
      strokeWidth={0.8 + 1.6 * noise(i + 6)}
      stroke={sun ? (i % 4 ? cream : gold) : i % 2 ? cream : blue}
      opacity={sun ? 0.87 : 0.42}
    />
  );
});
const birds = series(6).map((i) => (
  <path
    key={i}
    transform={`translate(${-144 + i * 29} ${-174 - 28 * Math.sin(i * 0.68)}) scale(${0.5 + i * 0.1})`}
    d="M-15 -7Q-7 -7 0 -2Q9 -9 16 -7Q9 -6 0 2Z"
    fill={soot}
  />
));
export const Lake = memo(function Lake() {
  const clip = useId();
  const id = useId();
  const horizon = useId();
  const bank = series(17).map((i) => {
    const [x, y] = polar(202 + i * 2.8, 269 + noise(i) * 35);
    return <Pine key={i} x={x} y={y} h={50 + noise(i) * 94} />;
  });
  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <clipPath id={clip}>
          <circle r="280" />
        </clipPath>
        <Watercolor id={id} />
        <linearGradient id={horizon} x2="0" y2="100%">
          <stop stopColor={jade} stopOpacity=".38" />
          <stop offset=".34" stopColor={paper} />
          <stop offset="1" stopColor={gold} stopOpacity=".25" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clip})`} transform="scale(1.043)">
        <path d="M-290-290H290V75H-290Z" fill={`url(#${horizon})`} />
        <circle cx="79" cy="-155" r="57" fill={vermilion} opacity=".84" />
        <path d="M-32-137H177M51-128H270M-150-150H66" stroke={paper} strokeWidth="2" opacity=".8" />
        {ridges}
        {birds}
        <Temple />
        {trees}
        <path
          d="M-310 58L-109 37L-151 29H136L96 36L306 63V301H-310Z"
          fill={`url(#${id})`}
          stroke={blue}
          strokeWidth="2"
        />
        {glints}
        <Boat />
        {bank}
      </g>

      <g fill="none">
        <circle r="291" stroke={blue} strokeWidth="2" />
        <circle r="288" stroke={cream} strokeWidth="1.25" opacity=".8" />
        <circle r="294" stroke={gold} strokeWidth="1.6" />
      </g>
    </g>
  );
});
