import {
  gilt,
  paper,
  seal,
  series,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';

export function Tassel() {
  const strands = series(35).map((i) => (
    <path
      key={i}
      stroke={i % 3 ? seal : gilt}
      opacity=".76"
      d={`M${(i - 17) * 0.86} 226 Q${(i - 17) * 1.13 - 8} 302 ${(i - 17) * 1.73 + 8} ${360 + 14 * Math.sin(i * 3)}`}
    />
  ));

  return (
    <g fill="none" stroke={seal} strokeWidth="2.1">
      <path d="M0 0V52M0 101V124C-97 197 84 204 0 124C-81 225 86 220 0 124M0 125V216" />
      <path d="M0 135L32 167L0 199L-32 167Z M0 141L26 167L0 193L-26 167Z" />
      <circle cy="167" r="11" fill="var(--tt-color-line)" stroke={gilt} />
      {strands}
      <path d="M-17 230Q-17 199 0 201T17 230Z" fill={seal} />
      <path d="M-16 221H16M-17 226H17" stroke={paper} />
    </g>
  );
}
