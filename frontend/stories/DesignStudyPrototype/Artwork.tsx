import { useId } from 'react';
import type { Direction } from '@stories/DesignStudyPrototype/fixture';

export function Seal() {
  return (
    <svg
      viewBox="0 0 42 42"
      width="36"
      height="36"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M37 18a17 17 0 1 1-15-14M10 22q2 9 11 9t11-9zm7 11h8" />
      <path d="M19 19c-6-4-3-9-3-9s6 4 3 9ZM22 18Q22 6 36 4q-1 12-14 14m0 0 9-10" />
    </svg>
  );
}

function Botanical() {
  const id = useId();
  const leaves = [
    'translate(50 91) rotate(-118) scale(.7 .66)',
    'translate(66 81) rotate(-88) scale(.84 .96)',
    'translate(85 64) rotate(-63) scale(.72 .68)',
    'translate(108 39) rotate(-36) scale(.78 .75)',
    'translate(106 43) rotate(-6) scale(.89 .71)',
    'translate(88 64) rotate(9) scale(.86 .9)',
    'translate(63 84) rotate(20) scale(1.05 .95)',
    'translate(39 98) rotate(21) scale(.63 .57)',
  ].map((position) => <use key={position} href={'#' + id} transform={position} />);
  const petals = Array.from({ length: 6 }, (_, n) => (
    <path
      key={n}
      transform={'rotate(' + n * 60 + ')'}
      d="M0 0C-9-4-14-16-5-17Q-1-21 4-17C11-17 10-6 0 0Z M-1-4 -5-13 M1-6 3-14"
    />
  ));
  const stamens = Array.from({ length: 13 }, (_, n) => (
    <g key={n} transform={'rotate(' + (n * 360) / 13 + ')'}>
      <path d="M0 0 2-6" />
      <circle cx="2" cy="-6" r="1.1" fill="currentColor" />
    </g>
  ));
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 185 128"
      stroke="currentColor"
      strokeWidth="1"
      fill="none"
      strokeLinecap="round"
    >
      <defs>
        <g id={id} fill="var(--sheet)">
          <path d="M0 0C18-14 29-19 48-12Q58-9 75-10C51-4 42 17 0 0Z" />
          <path
            d="M0 0Q35-2 74-10M8-1Q16-5 17-9M13-1Q24-6 25-12M21-2Q31-8 32-13M28-3Q37-8 39-14M35-4Q42-8 46-12M42-5 53-10M8 0 17 4M14-1Q23 3 28 4M21-2Q29 2 37 3M29-3Q40 1 45 0M38-4Q45-2 50-3M46-5 56-6"
            strokeWidth=".65"
          />
          <path d="M4-2Q24-18 44-13Q25-10 4-2" fill="currentColor" opacity=".23" />
        </g>
      </defs>
      <path d="M9 115Q83 87 114 28L93 59Q63 99 10 118Z" fill="currentColor" />
      {leaves}
      <g transform="translate(79 75) rotate(20)" fill="var(--sheet)" strokeWidth=".74">
        {petals}
        <g color="var(--accent)">{stamens}</g>
      </g>
      <path d="M56 89Q46 77 32 74M35 74Q23 76 20 67Q31 62 35 74M20 67Q23 70 35 74" />
    </svg>
  );
}

function Porcelain() {
  const glaze = useId();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 128"
      stroke="currentColor"
      strokeWidth="1.25"
      fill="none"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={glaze}>
          <stop stopColor="var(--tt-color-line)" />
          <stop offset=".23" stopColor="var(--tt-color-tint)" />
          <stop offset=".46" stopColor="var(--sheet)" />
          <stop offset=".84" stopColor="var(--tt-color-tint)" />
          <stop offset="1" stopColor="var(--tt-color-line)" />
        </linearGradient>
      </defs>
      <circle cx="90" cy="64" r="58" fill="var(--tt-color-tint)" stroke="none" />
      <ellipse cx="92" cy="109" rx="56" ry="5" fill="currentColor" opacity=".12" />
      <path d="M70 34C56 19 80 22 73 9M92 27C84 20 99 15 94 7M111 34Q106 28 114 20" opacity=".52" />
      <g fill={'url(#' + glaze + ')'}>
        <path d="M22 94C27 114 154 114 158 94Z" />
        <ellipse cx="90" cy="94" rx="68" ry="8" />
        <path d="M26 51C42 58 38 81 67 92V96Q90 101 113 96V92C142 81 138 58 154 51Z" />
        <ellipse cx="90" cy="51" rx="64" ry="9" />
        <path d="M36 50Q89 15 144 50Q90 60 36 50Z" />
        <path d="M76 30Q90 36 82 40Q90 43 98 40Q90 36 104 30Z" />
        <ellipse cx="90" cy="30" rx="14" ry="3" />
      </g>
      <path d="M67 92Q90 96 113 92M37 60Q90 68 143 60M28 98Q90 110 152 98" stroke="var(--accent)" />
      <path
        d="M70 85Q84 81 100 68M81 81Q77 79 78 71Q85 75 81 81M86 78Q90 72 88 69Q84 72 86 78M95 72Q103 73 105 67Q97 66 95 72M83 80Q93 78 102 81Q92 86 83 80"
        fill="currentColor"
      />
    </svg>
  );
}

function Mountains() {
  const contours = Array.from({ length: 14 }, (_, n) => (
    <path
      key={n}
      d={
        'M1 ' +
        (86 + n * 3) +
        ' Q25 ' +
        (66 + n * 2) +
        ' 56 ' +
        (83 + n * 2.7) +
        ' T132 ' +
        (72 + n * 3.1) +
        ' T186 ' +
        (72 + n * 2)
      }
    />
  ));
  return (
    <svg
      viewBox="0 0 188 130"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth=".95"
    >
      <circle cx="113" cy="44" r="30" fill="currentColor" />
      <path
        d="M10 75 65 34 85 51 98 44 131 68 165 49 186 66V92H10"
        fill="var(--sheet)"
        stroke="none"
      />
      <path d="M10 75 65 34 85 51 98 44 131 68 165 49 186 66M39 71 65 34 60 50 76 66 98 44 87 63M123 71 165 49 156 62M65 34 79 64M142 68 165 49" />
      <g strokeWidth=".74">{contours}</g>
    </svg>
  );
}

export function Artwork({ direction }: { direction: Direction }) {
  if (direction === 'A') return <Botanical />;

  if (direction === 'B') return <Porcelain />;

  return <Mountains />;
}
