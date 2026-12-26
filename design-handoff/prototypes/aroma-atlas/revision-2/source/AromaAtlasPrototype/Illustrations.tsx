import { gilt, paper, polar, rad, seal, series, soot } from '@stories/AromaAtlasPrototype/Common';

// Original pen drawings. Each little study is set on a 100-unit square.
const drawings = [
  'M-29 40Q-11 17 26-31 M-8 12Q-28 -29 38-41Q35 8 -8 12Z M-18 25Q-51 8 -33-24Q-7-8-18 25Z M-16 24Q4 -2 39 15Q17 44 -16 24Z M1 1L0-17M10-11L25-13M-18 24L-30-10M-16 24L22 18',
  'M-15 44Q0 21 6 -29M-3 19Q-20-10 -40 -3Q-34 25 -3 19 M0 9Q22-22 40-12Q32 12 0 9 M1-5Q-21-5 -23-26Q-1-25 1-5 M4-16Q-8-40 13-43Q22-25 4-16M-9 30Q4 14 29 24Q17 41-9 30M-3 19L-29 3M0 9L28-9M-9 30L16 26',
  'M-8 2C-74 0-23-61-5-9 C-15-62 51-39 9-6 C51-35 55 31 9 6 C49 38-15 59-4 10 C-19 58-67 13-8 2Z M-16 -14L-5-4M7-17L4-6M18 1L7 1M9 17L3 6M-14 14L-6 4 M7 0A7 7 0 1 1 6.99 -0.5Z',
  'M33 8A33 33 0 1 1 32.9 6Z M26 8A26 26 0 1 1 25.9 6Z M0-18V34M-26 8H26M-18-10L18 26M-18 26L18-10M-3-25Q-20-45 -40-32Q-25-14-3-25Q5-38 19-38',
  'M0-15C-28-42 -52 5 -19 27Q-4 37 0 42Q4 37 19 27C52 5 28-42 0-15Z M0-15C26 1 1 22 0 42M0-15Q-10-28 -4-40M-5-29Q20-52 40-27Q16-18-5-29 M-23-9Q-32 4 -24 14',
  'M0-28Q-7-9 -21 5C-45 44 43 50 21 5Q7-9 0-28Z M-16 10Q-21 22-10 26M16-15Q33-20 35-40Q13-37 16-15Z M-12-19Q-28-19-33-36Q-12-39-12-19Z',
  'M0-8Q9-26 33-33Q27-11 8 0Q29-8 46 0Q26 10 8 2Q25 12 32 32Q8 25 2 8Q10 26 0 46Q-10 25-2 8Q-12 26-32 32Q-26 12-8 2Q-26 10-46 0Q-25-10-8-2Q-26-12-32-32Q-12-26-2-8Q-10-25 0-46Q10-24 0-8Z M-19-19L19 19M-19 19L19-19M-24 0H24M0-24V24',
  'M-28 41L22-31M-19 28Q-42 7-25-13Q-9 3-19 28Q7 6 21 20Q9 39-19 28 M-6 9Q-26-15-10-30Q7-13-6 9Q16-9 33 4Q20 21-6 9 M8-11Q8-39 33-41Q36-17 8-11Z',
  'M-24-11Q-19-44 10-31Q34-25 28 1Z M-25-10Q-46 28-13 40Q14 44 28 1M-10-7Q-27 21-16 34M8-4Q8 24-10 35M-20-21L8-32M-7-10L21-24M10-6L28-15 M-16-26L-2-8 M-4-31L13-5M10-30L26-9M9-31Q12-40 23-42',
  'M-38 33Q-5 12 8-27 M-14 12Q1 13 27 3M-5 -2L-25-17M8-27L0-40M8-27L13-44M8-27L25-39M8-27L31-25M8-27L-10-35 M-25-17L-24-35M-25-17L-38-30M-25-17L-43-13M-25-17L-41-1M-25-17L-31 2M27 3L39-11M27 3L45 4M27 3L42 15M27 3L29 21M27 3L17 23M-11 12C-28 19 -3 51 9 37Q19 27-11 12ZM-9 21L-9 28L2 26L1 34L8 32',
  'M-36 4C-28-41 24-41 34 1Q5 13-36 4Z M-6 7Q-3 24 -14 37Q-3 45 14 36Q5 15 7 7M-25 4L-8-2M22 4L7-2M-34 4Q-4-13 32 1 M-21-11L-18-15M2-21L6-20M15-13L18-10 M-38 36L-16 35M18 36L33 33',
  'M-42 7Q-24 9 -10-14C13-46 46-22 36 2Q32-16 18-11Q2-6 5 15M-43 20Q-21 23 -7 0Q0-13 12-15M-36 33Q-12 28-4 13Q14 35 40 14 M-30 2Q-12 1-4-14M-23 32Q-2 20 9 31Q25 37 39 28M-30-16A4 4 0 1 1-30.5-16Z',
];

export function Motif({ id, size, ink = soot }: { id: number; size: number; ink?: string }) {
  return (
    <path
      transform={`scale(${size / 100})`}
      d={drawings[id]}
      fill="none"
      stroke={ink}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      pointerEvents="none"
    />
  );
}

export function Blossom() {
  const petals = series(14).map((i) => {
    const inner = i >= 7;
    const turn = (i * 360) / 7 + (inner ? 28 : 0);
    const color = inner ? '#e5afe0' : '#ce8d79';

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
          opacity=".35"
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
        <circle cx={x} cy={y} r={3.7} fill="#b77c28" />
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
      <path d={`M-480 140L${points.join(' ')}L480 140Z`} fill="#52766e" />
      <g fill="none" opacity=".58" stroke="#304b45">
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
        <path d="M-17-9V-102Q22-72 31-20Z" fill="#d2a56b" stroke={soot} strokeWidth="2" />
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
