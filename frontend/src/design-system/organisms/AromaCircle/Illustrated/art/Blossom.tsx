import {
  gilt,
  paper,
  polar,
  seal,
  series,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';

export function Blossom() {
  const petals = series(14).map((i) => {
    const inner = i >= 7;
    const turn = (i * 360) / 7 + (inner ? 28 : 0);
    const color = inner ? 'var(--tt-wheel-blush)' : seal;

    return (
      <g key={i} transform={`rotate(${turn}) scale(${inner ? 0.68 : 1})`}>
        <path
          d="M0 -7 C-43 -40 -58 -98 -27 -112 Q-15 -121 -7 -115 Q1 -109 13 -121 C53 -129 59 -54 0 -7Z"
          stroke={gilt}
          strokeWidth="1.45"
          fill={paper}
        />
        <path
          d="M0-8Q-48-77-27-112Q-32-72 0-49Q19-101 13-121Q50-95 0-8"
          fill={color}
          opacity={inner ? 0.5 : 0.16}
        />
        <path
          d="M-1 -8 Q-9 -64 -5 -89 M0 -22 Q17 -63 22 -99M-1 -29Q-22-61 -24-86 M6-47L17-69"
          fill="none"
          stroke={gilt}
          strokeWidth="1"
          opacity=".55"
        />
      </g>
    );
  });
  const stamens = series(25).map((i) => {
    const [x, y] = polar(i * 14.4, 26 + 7 * Math.sin(i * 2.7));

    return (
      <g key={i}>
        <path d={`M0 0 L${x} ${y}`} stroke={gilt} strokeWidth="1.5" />
        <circle cx={x} cy={y} r={3.7} fill="var(--tt-wheel-highlight)" stroke={gilt} />
      </g>
    );
  });

  return (
    <g aria-hidden="true">
      {petals}
      {stamens}
      <circle r="10" fill={gilt} />
    </g>
  );
}
