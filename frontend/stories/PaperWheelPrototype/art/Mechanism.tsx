import { rad, rotate, sequence } from '@stories/PaperWheelPrototype/model';
import s from '@stories/PaperWheelPrototype/Sheet.module.css';

// Draw the wood, lashings and bolt heads with line work on the same paper as the labels.
const ink = 'var(--tt-color-ink)';
const wood = '#c19b65';
const stock = '#ecdbb7';
const red = 'var(--tt-color-error)';

function teeth(n: number) {
  function point(index: number, r: number) {
    const turn = (index * 2 * Math.PI) / n;
    return [Math.sin(turn) * r, -Math.cos(turn) * r].join(',');
  }
  return (
    'M' +
    sequence(n)
      .map((i) =>
        [point(i, 80), point(i + 0.12, 89), point(i + 0.53, 89), point(i + 0.62, 80)].join(' '),
      )
      .join(' ') +
    'Z'
  );
}
const cog = teeth(32);

export function Peg({ r = 4, y = 0 }: { r?: number; y?: number }) {
  return (
    <g transform={'translate(0 ' + y + ') scale(' + r / 5 + ')'} stroke={ink} strokeWidth="1.2">
      <circle r="5" fill={stock} />
      <path d="M-3.5 2L2 -3.4M-2 3.2L3.5 -2" strokeWidth=".85" />
    </g>
  );
}

function Bearing() {
  const incisions = sequence(12).map((i) => (
    <path key={i} transform={rotate(i * 30)} d="M-1 -17L1 -14" strokeWidth="1.1" />
  ));
  return (
    <g stroke={ink} strokeWidth="1.35">
      <circle r="27" fill={wood} />
      <circle r="23" fill={stock} />
      <circle r="19.3" fill="none" strokeWidth=".7" />
      {incisions}
      <rect x="-9" y="-9" width="18" height="18" fill={ink} />
      <path d="M-7 6V-7H6L3 -4H-4V3Z" fill={wood} stroke="none" />
    </g>
  );
}

function Flywheel() {
  const hatching = sequence(32).map((i) => (
    <path key={i} transform={rotate(i * 11.25)} d="M1 -80L5 -85M1 -84L4 -87" strokeWidth=".7" />
  ));
  const spokes = sequence(8).map((i) => (
    <g key={i} transform={rotate(45 * i)}>
      <path
        d="M-9 -18L-5 -54Q-5 -62 -14 -65L-14 -67Q0 -64.5 14 -67V-65Q5 -62 5 -54L9 -18Z"
        fill={stock}
        strokeWidth="1.4"
      />
      <path
        d="M5 -26L2.5 -53Q3 -61 9 -65M-4 -28L-2 -46M-7 -61L-3 -57M-9 -64L-3 -60M-6 -65L-2 -63"
        strokeWidth=".78"
      />
      <Peg r={2.8} y={-72.6} />
    </g>
  ));
  return (
    <g stroke={ink} strokeLinejoin="round" fill="none">
      <path
        d={cog + ' M0 -65A65 65 0 1 1 0 65A65 65 0 1 1 0 -65Z'}
        fillRule="evenodd"
        fill={wood}
        strokeWidth="1.4"
      />
      <circle r="78.3" strokeWidth="1.35" />
      <circle r="72.5" stroke={stock} strokeWidth="7" />
      <circle r="68.5" />
      {hatching}
      {spokes}
    </g>
  );
}

export function Hub({
  radius,
  arm,
  offset = 0,
}: {
  radius: number;
  arm?: number;
  offset?: number;
}) {
  const hasArm = arm !== undefined;
  return (
    <g
      aria-hidden="true"
      pointerEvents="none"
      transform={'scale(' + radius / 100 + ')'}
      stroke={ink}
      fill="none"
      strokeLinecap="round"
    >
      <circle r="99" strokeWidth="1.1" />
      <circle r="95" strokeWidth=".6" />
      <g transform={rotate(offset)}>
        <Flywheel />
      </g>
      {hasArm && (
        <g className={s.hand} style={{ transform: 'rotate(' + arm + 'deg)' }}>
          <path
            d="M0 -100L-10 -69L-5 -65L-8 39Q-18 50 -11 61L0 71L11 61Q18 50 8 39L5 -65L10 -69Z"
            fill={red}
            strokeWidth="1.3"
          />
          <path d="M0 -94L0 -29M0 29V38M-6 -68L0 -71L6 -68" stroke={stock} strokeWidth="1.1" />
          <circle cy="53" r="7" strokeWidth="1" fill={stock} />
          <circle cy="53" r="4" fill={ink} />
        </g>
      )}
      <Bearing />
    </g>
  );
}

export function Rim({ count }: { count: number }) {
  const calibration = sequence(count)
    .map((i) => {
      const a = ((i * 360) / count) * rad;
      const r = i % 4 === 0 ? 484 : i % 2 === 0 ? 487 : 489;
      return (
        'M' +
        r * Math.sin(a) +
        ' ' +
        -r * Math.cos(a) +
        'L' +
        494 * Math.sin(a) +
        ' ' +
        -494 * Math.cos(a)
      );
    })
    .join('');
  const corners = sequence(4).map((i) => (
    <g key={i} transform={rotate(90 * i)}>
      <path d="M-7 -494L0 -484L7 -494Z" fill={red} strokeWidth=".6" />
      <path d="M-489 -403V-489H-403M-477 -428V-477H-428M-489 -469H-469V-489" strokeWidth="1.4" />
      <path d="M-489 -399V-392M-399 -489H-392M-465 -450H-435M-450 -465V-435" strokeWidth=".9" />
      <circle cx="-450" cy="-450" r="8" strokeWidth="1" />
      <circle cx="-450" cy="-450" r="2" fill={ink} />
    </g>
  ));
  return (
    <g aria-hidden="true" pointerEvents="none" stroke={ink} fill="none">
      <circle r="480" strokeWidth="1.9" />
      <circle r="484" strokeWidth=".9" />
      <circle r="494" strokeWidth="1.3" />
      <path strokeWidth="1.12" d={calibration} />
      {corners}
    </g>
  );
}

export function Seal() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="42"
      height="42"
      aria-hidden="true"
      stroke={red}
      strokeLinejoin="round"
      fill="none"
    >
      <path strokeWidth="2.5" d="M3 3L45 2.5L44.7 45L3.2 45.4Z" />
      <path strokeWidth="1.2" d="M6 6L41.8 5.3L42 42L6 42.2Z" />
      <path
        strokeWidth="3.1"
        d="M9 13H39M15 8L16 18M32 8L31 18M9 24Q17 23 24 16Q30 22 39 24M10 28H38M24 22V39M18 31L10 38M30 31L38 38"
      />
    </svg>
  );
}
