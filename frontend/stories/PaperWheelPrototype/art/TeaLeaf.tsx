import { rad, sequence } from '@stories/PaperWheelPrototype/model';

// Each pass tapers into separate bristle marks. Keep the ink outside the colored type band.
function brush(start: number, sweep: number, radius: number, weight: number) {
  const stops = sequence(Math.ceil(sweep) + 1);
  function point(index: number, side: number) {
    const t = index / (stops.length - 1);
    const a = (start + t * sweep) * rad;
    const spread =
      weight *
      (0.11 + 0.89 * Math.pow(Math.sin(Math.PI * t), 0.78)) *
      (1 + 0.12 * Math.sin(6 * a) + 0.08 * Math.sin(13 * a));
    const r =
      radius +
      side * spread +
      0.95 * Math.sin(3 * a) +
      0.32 * Math.sin(19 * a) +
      0.17 * Math.sin(41 * a);
    return (Math.sin(a) * r).toFixed(2) + ' ' + (-Math.cos(a) * r).toFixed(2);
  }
  return (
    'M' +
    stops.map((i) => point(i, 1)).join(' ') +
    ' ' +
    stops
      .reverse()
      .map((i) => point(i, -1))
      .join(' ') +
    'Z'
  );
}
const wash = brush(-54, 352, 488, 3.8);
const fringe = brush(59, 243, 493, 0.72);
const tail = brush(246, 175, 486, 1.35);
const hairline = brush(272, 136, 491, 0.56);
const tip = brush(217, 118, 483, 0.53);

function TeaLeaf() {
  return (
    <g transform="rotate(32)">
      <path
        d="M-12 81C-10 73 -6 67 -4 57C-2 49 -5 43 -2 39L3 44C0 57 -3 72 -8 82Q-10 84 -12 81Z"
        fill="#665133"
      />
      <path
        fill="#244b39"
        d="M-3 60Q-21 50 -28 30L-30 32Q-35 23 -35 15L-37 17Q-39 9 -37 1L-39 3Q-39 -8 -35 -14L-37 -14Q-35 -22 -30 -27L-33 -27Q-29 -35 -23 -40L-25 -41Q-19 -48 -14 -50L-16 -51Q-9 -57 -2 -60L-4 -61Q7 -66 12 -70C18 -74 22 -83 26 -86Q24 -74 25 -64L27 -66Q25 -58 28 -52L30 -54Q28 -46 32 -39L34 -41Q32 -33 36 -26L38 -28Q36 -18 38 -12L40 -14Q40 -4 38 3L40 2Q40 12 35 19L37 19Q35 27 29 32L31 33Q26 42 17 47L19 48Q9 55 -3 60Z"
      />
      <path
        d="M-3 58C15 9 -10 -27 25 -83Q22 -68 25 -56L23 -58Q24 -45 29 -41L27 -42Q29 -32 33 -28L31 -29Q36 -19 35 -11L37 -12Q38 -3 35 6L37 5Q36 14 31 21L33 20Q30 28 24 33L26 33Q16 49 -3 58Z"
        fill="#51734d"
      />
      <path
        fill="#8a9860"
        opacity=".63"
        d="M8 -42Q18 -76 24 -81Q18 -69 23 -53Q15 -51 8 -42M6 22Q20 11 31 11Q28 21 24 26Q15 35 1 43"
      />
      <path fill="#ebda9e" d="M-7 70C10 22 -7 -28 21 -73C-3 -21 14 17 -7 70Z" />
      <g fill="#e1d7a2" opacity=".86">
        <path d="M1 43Q-16 39 -26 18Q-13 37 2 40M3 28C-10 22 -21 19 -31 -2C-20 15 -7 19 4 25M4 10Q-16 2 -28 -19Q-10 3 4 7M4 -7Q-12 -14 -20 -34Q-10 -16 5 -10M6 -24Q-6 -30 -10 -47Q-3 -32 7 -27M10 -42Q3 -46 1 -56Q6 -47 11 -45" />
        <path d="M1 48Q18 40 27 25Q18 37 2 45M3 33Q13 24 22 20Q29 17 34 3Q29 13 21 18Q12 21 4 30M5 15C18 4 27 4 33 -13Q26 0 17 2L5 12M5 -3Q9 -9 20 -15Q28 -21 29 -31Q25 -20 16 -15L5 -6M7 -21Q11 -27 18 -33Q23 -37 24 -45Q21 -37 15 -33L7 -25M10 -39Q23 -52 21 -62Q20 -52 11 -44" />
      </g>
      <path
        d="M-29 1L-19 10M-27 4L-22 11M-20 23L-14 28M-16 -22L-7 -16M-12 -23L-5 -18M-23 -17L-14 -7M20 -25L14 -19M27 6L16 13M25 5L19 9M24 28L14 36"
        opacity=".52"
        fill="none"
        stroke="#dac994"
        strokeWidth=".94"
        strokeLinecap="round"
      />
    </g>
  );
}

export function LeafPrint({ radius }: { radius: number }) {
  return (
    <g aria-hidden="true" pointerEvents="none" data-art="tea-leaf">
      <g fill="#344b37">
        <circle r="480" stroke="var(--tt-color-ink)" fill="none" strokeWidth="1.7" />
        <path d={wash} opacity=".82" />
        <path d={tail} opacity=".85" />
        <path d={fringe} opacity=".64" />
        <path d={hairline} opacity=".57" />
        <path d={tip} opacity=".7" />
      </g>
      <g transform={'scale(' + radius / 100 + ')'}>
        <circle r="100" fill="none" stroke="#414431" strokeWidth="1.4" />
        <path
          d="M-55 72C-108 34 -100 -42 -43 -76C6 -107 71 -76 86 -23C64 -74 8 -100 -42 -72C-94 -42 -106 28 -55 72ZM-59 70C-13 110 64 92 87 28Q93 10 91 -14C92 42 53 89 -4 89Q-33 88 -59 70Z"
          fill="#7e8d5d"
          opacity=".66"
        />
        <TeaLeaf />
      </g>
    </g>
  );
}
