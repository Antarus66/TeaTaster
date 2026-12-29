import { series, soot } from '@/design-system/wheels/rendering/Illustrated/art/geometry';
import { cream, vermilion } from '@/design-system/wheels/designs/RipplePools/profile/pigments';

export function Temple() {
  const roofs = series(3).map((i) => {
    const w = 17 + 4 * i;
    return (
      <g key={i} transform={`translate(0 ${i * 13})`}>
        <path d="M-11 0H11V12H-11Z" fill={vermilion} stroke={soot} />
        <path d="M-7 0V12M0 0V12M7 0V12" stroke={cream} strokeWidth="2" />
        <path d={`M${-w} -3Q-9 -1 0 -12Q9 -1 ${w} -3L${w - 6} 2H${6 - w}Z`} fill={soot} />
      </g>
    );
  });
  return (
    <g transform="translate(-159 2)">
      <path d="M0 -8V-28" stroke={soot} strokeWidth="1.6" />
      <circle cy="-20" r="2" fill={soot} />
      {roofs}
    </g>
  );
}
