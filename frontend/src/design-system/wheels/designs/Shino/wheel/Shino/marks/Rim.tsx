import art from '@/design-system/wheels/designs/Shino/wheel/Shino/shino.json';
import { memo, useId } from 'react';

const spots = Array.from({ length: 275 }, (_, i) => {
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
export const Rim = memo(function Rim() {
  const id = useId();
  return (
    <g pointerEvents="none" aria-hidden="true" fill={art.iron} opacity=".69">
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency=".1 .26"
          numOctaves="2"
          seed="41"
          result="fibers"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="fibers"
          scale="4"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <g filter={'url(#' + id + ')'} fill="none" stroke={art.iron}>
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
});
