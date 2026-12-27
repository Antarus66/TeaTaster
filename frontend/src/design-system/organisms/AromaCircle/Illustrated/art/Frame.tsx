import {
  gilt,
  paper,
  series,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';

export function Frame({ radius = 483, color = gilt }: { radius?: number; color?: string }) {
  const seeds = series(12).map((i) => (
    <g key={i} transform={`rotate(${i * 30 + 15}) translate(0 -${radius})`}>
      <path d="M-16 0 Q-6 -1 0 -7 Q6 -1 16 0 Q6 1 0 7 Q-6 1 -16 0" fill={paper} />
      <circle r="2" fill={color} />
    </g>
  ));

  return (
    <g fill="none" stroke={color} strokeWidth="1.25" pointerEvents="none" opacity=".8">
      <circle r={radius - 6} strokeWidth=".75" />
      <circle r={radius} />
      {seeds}
    </g>
  );
}
// Original pen drawings. Each little study is set on a 100-unit square.
