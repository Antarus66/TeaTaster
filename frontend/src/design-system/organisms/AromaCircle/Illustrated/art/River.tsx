import {
  paper,
  rad,
  seal,
  series,
  soot,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';

function Ridge({ layer }: { layer: number }) {
  const points = series(241).map((i) => {
    const x = (i - 120) * 4;
    const t = x + 83 * layer;
    const y =
      layer * 34 -
      52 -
      (27 + layer * 7) * Math.sin(t * 0.016) -
      21 * Math.cos(t * 0.032) -
      8 * Math.sin(t * 0.078) -
      3 * Math.cos(t * 0.146) -
      4 * Math.sin(i * 71) +
      (65 - layer * 5) * Math.cos(x * 0.006);

    return [x, y];
  });
  const marks = points.map(([x, y], i) => {
    const height = 12 + 26 * Math.sin(i * 179) ** 2;

    return (
      <path key={i} d={`M${x} ${y} q${(i % 9) - 13} 12 -23 ${height}`} strokeWidth={(i % 3) + 1} />
    );
  });

  return (
    <g opacity={0.17 + layer * 0.115}>
      <path d={`M-480 140L${points.join(' ')}L480 140Z`} fill="var(--tt-color-focus)" />
      <g fill="none" opacity=".58" stroke="var(--tt-color-green)">
        {marks}
      </g>
    </g>
  );
}

// One original river scene scaled to each aperture. No museum images or external assets.
export function River({ width, aspect = 1 }: { width: number; aspect?: number }) {
  const layers = series(4).map((layer) => <Ridge key={layer} layer={layer} />);
  const ripples = series(58).map((i) => {
    const x = 374 * Math.sin(i * 53 * rad);
    return (
      <path
        key={i}
        d={`M${x} ${112 + i * 1.76}h${12 + 68 * Math.cos(i * 37) ** 2}`}
        stroke={soot}
        opacity={0.13 + 0.2 * Math.sin(i) ** 2}
        strokeWidth="1.4"
      />
    );
  });
  const birds = series(5).map((i) => (
    <path
      key={i}
      transform={`translate(${-99 + 34 * i} ${-82 - 23 * Math.sin(i * 1.1)}) scale(${0.65 + i * 0.1})`}
      d="M-17-10Q-6-9 0-2Q7-11 16-10Q6-7 0 3Z"
      fill={soot}
    />
  ));

  return (
    <g transform={`scale(${width / 900}) translate(0 -35)`} aria-hidden="true" pointerEvents="none">
      <ellipse
        cx="120"
        cy="-79"
        rx={49 / Math.sqrt(aspect)}
        ry={49 * Math.sqrt(aspect)}
        fill={seal}
        opacity=".55"
      />
      {layers}
      <path d="M-480 105Q-270 108 -66 103T480 102V220H-480Z" fill={paper} />
      {ripples}
      {birds}
      <g transform="translate(-29 148)" fill={soot}>
        <path d="M-78-11Q-1 0 90-18L70-2Q11 4 -56-1Z" />
        <path
          d="M-17-9V-102Q22-72 31-20Z"
          fill="var(--tt-wheel-highlight)"
          stroke={soot}
          strokeWidth="2"
        />
        <path
          d="M-15 -84L8 -67 M-15-64 L20-50M-15-44L26-34M-15-25L29-22 M-17-5V-110L-53-16"
          fill="none"
          stroke={soot}
          strokeWidth="2.4"
        />
      </g>
    </g>
  );
}
