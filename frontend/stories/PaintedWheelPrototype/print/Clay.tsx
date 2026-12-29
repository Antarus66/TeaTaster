import { useId } from 'react';
import { sequence } from '@stories/PaperWheelPrototype/model';

export function Bowl({ radius }: { radius: number }) {
  const id = useId();
  return (
    <g>
      <defs>
        <radialGradient id={id + 'body'}>
          <stop stopColor="#b0d1bf" />
          <stop offset={radius / 484} stopColor="#699888" />
          <stop offset={radius / 484 + 0.13} stopColor="#bed5c2" />
          <stop offset=".76" stopColor="#d0dfc8" />
          <stop offset=".969" stopColor="#b6cfb7" />
          <stop offset=".991" stopColor="#f8efce" />
          <stop offset="1" stopColor="#547a6a" />
        </radialGradient>
        <linearGradient id={id + 'light'} x1=".7" x2=".24" y1="0" y2="1">
          <stop stopColor="#22594e" stopOpacity=".25" />
          <stop offset=".53" stopColor="#eef3cd" stopOpacity=".16" />
          <stop offset=".79" stopColor="#fffcee" stopOpacity=".49" />
          <stop offset="1" stopColor="#b4d7cb" stopOpacity=".04" />
        </linearGradient>
        <radialGradient id={id + 'foot'} cx=".47" cy=".4" r=".61">
          <stop stopColor="#c9dac0" />
          <stop offset=".64" stopColor="#a4c7b1" />
          <stop offset=".8" stopColor="#7fae98" />
          <stop offset=".844" stopColor="#ecf1d0" />
          <stop offset=".88" stopColor="#759f87" />
          <stop offset=".922" stopColor="#91b299" />
          <stop offset="1" stopColor="#567d70" stopOpacity="0" />
        </radialGradient>
        <filter id={id + 'flow'} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="3" seed="12" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <clipPath id={id + 'round'}>
          <circle r="483" />
        </clipPath>
      </defs>
      <circle r="484" fill={'url(#' + id + 'body)'} />
      <circle r="481" fill={'url(#' + id + 'light)'} />
      <circle r={radius} fill={'url(#' + id + 'foot)'} />
      <g clipPath={'url(#' + id + 'round)'}>
        <rect
          x="-484"
          y="-484"
          width="968"
          height="968"
          filter={'url(#' + id + 'flow)'}
          opacity=".16"
        />
      </g>
    </g>
  );
}

// Fixed coordinates keep every kiln mark in place through selection changes.
const spots = sequence(275).map((i) => {
  const angle = 2.4 * i;
  const r = 484 - ((i * 43.7) % 18) ** 2 * 0.12;
  return (
    <circle
      key={i}
      cx={r * Math.cos(angle)}
      cy={r * Math.sin(angle)}
      r={0.37 + ((i * 29) % 41) / 31}
    />
  );
});
export function Lip({ shino, filterId, seam }: { shino: boolean; filterId: string; seam: number }) {
  if (shino) {
    return (
      <g fill="#743611" opacity=".69">
        <g filter={'url(#' + filterId + ')'} fill="none" stroke="#743611">
          <circle r="483" strokeWidth="2.1" />
          <circle
            r="481"
            strokeWidth="3"
            opacity=".52"
            strokeDasharray="98 22 17 64 6 55 144 30 380 205 70 245 68 200"
          />
        </g>
        {spots}
      </g>
    );
  }

  return (
    <g transform={'rotate(' + seam + ')'}>
      <circle r="482" stroke="#fdf1da" opacity=".9" strokeWidth="3.2" />
      <circle r="485" stroke="#517b6f" opacity=".53" strokeWidth="1.7" />
      <path
        d="M-23 -484 Q-9 -487 18 -484 L15 -478 L7 -476 L-3 -470 L-8 -477 L-17 -477Z"
        fill="#80602a"
      />
      <path d="M-22 -482 Q-7 -487 16 -483 L11 -480 L-2 -475 L-9 -480Z" fill="#d2a658" />
      <path
        d="M-4 -475 l5 12 -3 13 4 11 1 9 -4 8 3 18 -4 13 1 17 -2 5 M3 -430 l-7 9 -1 8"
        stroke="#7d5929"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M-5 -475 l5 12 -3 13 4 11 1 9 -4 8 3 18 -4 13 1 17 -2 5 M2 -430 l-7 9 -1 8"
        stroke="#ffd679"
        strokeWidth="1.3"
      />
    </g>
  );
}
