import type { Finish } from '@stories/QuietWheelPrototype/model';

// Original marks. Each uses a small portion of the unprinted well.
function Tea() {
  return (
    <g transform="translate(-5 6) rotate(-8)" fill="#3d5945">
      <path d="M-39 33Q-20 23 -6 2Q5 -15 30 -28Q3 -10 -4 5Q-20 28 -38 35Z" />
      <path d="M-8 8C-5 -14 0 -29 34 -35C18 -30 20 -13 -8 8Z" />
      <path d="M-9 10Q-27 4 -19 -28C-18 -14 -6 -10 -9 10Z" opacity=".8" />
      <path d="M-18 20C1 6 16 6 31 16C14 9 2 24 -18 20Z" opacity=".74" />
      <path
        d="M-7 5Q4 -17 22 -28M-14 18Q4 13 16 14"
        stroke="var(--tt-color-paper)"
        strokeWidth="1.25"
        fill="none"
      />
    </g>
  );
}
function Bamboo() {
  return (
    <g fill="#364b39" transform="translate(0 6) scale(.93)">
      <path d="M-46 43Q-16 -23 40 -44Q-19 -13 -43 43M-27 12Q-21 -10 -25 -29Q-19 -14 -24 9M-13 -6Q11 -20 36 -11Q15 -17 -11 -3" />
      <path d="M-12 -6Q3 -38 42 -46Q25 -41 17 -29Q11 -17 -12 -6ZM-20 5C-9 1 4 21 9 44C-4 24 -20 24 -20 5Z" />
      <path
        d="M-23 -7C-39 -21 -33 -28 -29 -48C-30 -30 -17 -22 -23 -7ZM-26 7Q-44 -9 -52 -20Q-50 1 -26 7M-9 -5Q15 -12 47 16Q25 12 16 5Q4 -3 -9 -5"
        opacity=".74"
      />
    </g>
  );
}
function Mist() {
  return (
    <g fill="#53736d" transform="translate(0 4)">
      <path
        d="M-82 10Q-63 9 -49 -2T-28 -7Q-19 0 -6 -17Q6 -29 12 -23T26 -19Q37 -17 44 -8T81 7Q32 3 -82 10"
        opacity=".22"
      />
      <path d="M-78 16Q-57 14 -37 2T-6 2Q1 9 11 8Q28 3 39 5L69 16Q34 10 -78 16" opacity=".44" />
      <path d="M-59 22Q-29 17 -13 21Q-38 20 -59 22M3 19Q28 18 42 21Q29 19 3 19Z" opacity=".69" />
    </g>
  );
}
function Fruit() {
  return (
    <g transform="translate(0 7)">
      <path fill="#c19752" d="M-1 -17C28 -24 28 20 1 20C-24 19 -28 -23 -1 -17Z" />
      <path
        fill="#4a6046"
        d="M-1 -15Q1 -29 9 -33L9 -31Q2 -25 1 -14M1 -22Q-4 -36 -27 -33Q-14 -20 1 -22"
      />
    </g>
  );
}
function Strokes({ letter }: { letter: boolean }) {
  return letter ? (
    <g fill="#3e4835" transform="translate(1 5)">
      <path d="M-34 34C-17 16 -12 -26 39 -45C0 -27 13 2 -34 34Z" />
      <path d="M-27 28Q-7 -1 30 1Q15 -1 6 9Q1 14 -27 28Z" opacity=".69" />
      <path d="M-35 32Q-12 2 -25 -25Q-26 -7 -31 2Z" opacity=".8" />
    </g>
  ) : (
    <path
      d="M-51 26C-22 22 17 -27 49 -38Q38 -25 29 -21C7 -2 -9 32 -51 26ZM-44 30Q-20 29 5 5Q-20 33 -44 30"
      fill="#534938"
      opacity=".9"
    />
  );
}
function Mark({ finish }: { finish: Finish }) {
  switch (finish) {
    case 'silk':
      return <Tea />;
    case 'celadon':
      return (
        <circle
          r="82"
          stroke="#69877d"
          strokeWidth="1.5"
          opacity=".5"
          fill="#a4bca7"
          fillOpacity=".31"
        />
      );
    case 'bamboo':
      return <Bamboo />;
    case 'citrus':
      return <Fruit />;
    case 'mist':
      return <Mist />;
    case 'moon':
      return <circle cx="7" cy="-6" r="52" fill="#d2b979" opacity=".48" />;
    case 'letter':
    case 'waka':
      return <Strokes letter={finish === 'letter'} />;
    default:
      return null;
  }
}
export function Brush({ finish, radius }: { finish: Finish; radius: number }) {
  return (
    <g aria-hidden="true" pointerEvents="none">
      {finish === 'shino' && (
        <path
          d="M0 -485A485 485 0 1 1 -0.5 -485M 0 -483A483 483 0 1 1 -0.5 -483"
          stroke="#854830"
          strokeWidth="1.7"
          fill="none"
          opacity=".66"
        />
      )}
      <g transform={'scale(' + radius / 100 + ')'}>
        <Mark finish={finish} />
      </g>
    </g>
  );
}
