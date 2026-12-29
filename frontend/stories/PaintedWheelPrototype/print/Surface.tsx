import { memo, useId } from 'react';
import { sequence } from '@stories/PaperWheelPrototype/model';
import type { Finish } from '@stories/PaintedWheelPrototype/model';
import { Bowl, Lip } from '@stories/PaintedWheelPrototype/print/Clay';
import painting from '@stories/PaintedWheelPrototype/print/paintings.png';

// Original AI-generated paintings for this exploration. One 418px square per study.
// The brush script is decorative. No museum images, text or scans are embedded.
const source = typeof painting === 'string' ? painting : painting.src;
// A blank corner of each sheet supplies the grain under type. Mountains alone
// continue across the chart as a second, more distant range.
const samples = [
  [15, 7, 68],
  [10, 48, 101],
  [10, 12, 118],
  [16, 8, 86],
  [0, 0, 418],
  [143, 4, 97],
  [7, 26, 82],
  [6, 14, 111],
  [209, 12, 128],
];
const surfaces = {
  silk: { tile: 0, field: '#f5e6ca', depth: 0.24, scale: 1.18 },
  waka: { tile: 1, field: '#faf1dd', depth: 0.27, scale: 1.09 },
  bamboo: { tile: 2, field: '#fffaf0', depth: 0.17, scale: 1.13 },
  citrus: { tile: 3, field: '#fcf2df', depth: 0.3, scale: 1.14 },
  morning: { tile: 4, field: '#fffaf0', depth: 0.11, scale: 1.47 },
  mist: { tile: 4, field: '#f2eee3', depth: 0.32, scale: 1.47 },
  moon: { tile: 5, field: '#f6dfac', depth: 0.51, scale: 1.08 },
  resist: { tile: 6, field: '#ffefd4', depth: 0.26, scale: 1.09 },
  letter: { tile: 7, field: '#fff7e6', depth: 0.44, scale: 1.07 },
  shino: { tile: 8, field: '#fff9ef', depth: 0.38, scale: 1.16 },
};

type Props = { finish: Finish; radius: number };
function Print({ tile, size }: { tile: number; size: number }) {
  // Inset two pixels to exclude neighboring impressions.
  const x = (tile % 3) * 418 + 2;
  const y = Math.floor(tile / 3) * 418 + 2;
  return (
    <svg
      x={-size}
      y={-size}
      width={2 * size}
      height={2 * size}
      viewBox={[x, y, 414, 414].join(' ')}
      overflow="hidden"
    >
      <image href={source} width="1254" height="1254" />
    </svg>
  );
}

function Ground({ finish, radius }: { finish: Exclude<Finish, 'celadon'>; radius: number }) {
  const { tile, field, depth, scale } = surfaces[finish];
  const id = useId();
  const cloth = finish === 'resist' || finish === 'silk';
  const size = radius * scale;
  const [x, y, side] = samples[tile];
  const grain = [x + (tile % 3) * 418, y + Math.floor(tile / 3) * 418, side, side].join(' ');
  const soft = finish === 'mist' || finish === 'morning' || finish === 'silk';
  const folds =
    finish === 'moon' &&
    sequence(6).map((i) => (
      <rect
        key={i}
        x={-486 + 162 * i}
        y={-486}
        width="162"
        height="972"
        fill={'url(#' + id + 'fold)'}
      />
    ));
  return (
    <g>
      <defs>
        <clipPath id={id + 'plate'}>
          <circle r="484" />
        </clipPath>
        <pattern
          id={id + 'grain'}
          width={side * 1.35}
          height={side * 1.35}
          patternUnits="userSpaceOnUse"
          viewBox={grain}
          patternTransform="rotate(-3)"
        >
          <image href={source} width="1254" height="1254" />
        </pattern>
        <pattern
          id={id + 'weave'}
          width="5.6"
          height="4.3"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-1)"
        >
          <path
            d="M0 .6 H5.6 M1.8 0 V4.3"
            fill="none"
            stroke="#72501f"
            strokeWidth=".66"
            strokeOpacity=".4"
          />
          <path
            d="M0 2.6 H5.6 M4.1 0 V4.3"
            fill="none"
            stroke="#fffbea"
            strokeWidth="1.2"
            strokeOpacity=".75"
          />
        </pattern>
        <linearGradient id={id + 'fold'}>
          <stop stopColor="#8c5711" stopOpacity=".15" />
          <stop offset=".04" stopColor="#7d511e" stopOpacity=".04" />
          <stop offset=".99" stopColor="#fff2b0" stopOpacity=".22" />
          <stop offset="1" stopColor="#fff5c3" stopOpacity=".61" />
        </linearGradient>
        <radialGradient id={id + 'fade'}>
          <stop offset={soft ? '.56' : '.68'} stopColor="white" />
          <stop offset={soft ? '.7' : '.88'} stopColor="white" stopOpacity={soft ? '.95' : '.93'} />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask
          id={id + 'center'}
          maskUnits="userSpaceOnUse"
          x={-size}
          y={-size}
          width={2 * size}
          height={2 * size}
        >
          <circle r={size} fill={'url(#' + id + 'fade)'} />
        </mask>
      </defs>
      <g clipPath={'url(#' + id + 'plate)'}>
        <circle r="484" fill={field} />
        <g opacity={depth}>
          {finish === 'mist' || finish === 'morning' ? (
            <Print tile={tile} size={533} />
          ) : (
            <circle r="484" fill={'url(#' + id + 'grain)'} />
          )}
        </g>
        {folds}
        <g mask={'url(#' + id + 'center)'}>
          <Print tile={tile} size={size} />
        </g>
        {cloth && (
          <circle
            r="484"
            opacity={finish === 'silk' ? 0.105 : 0.18}
            fill={'url(#' + id + 'weave)'}
          />
        )}
      </g>
    </g>
  );
}
export const Surface = memo(function Surface({ finish, radius }: Props) {
  return (
    <g pointerEvents="none" aria-hidden="true">
      {finish === 'celadon' ? <Bowl radius={radius} /> : <Ground finish={finish} radius={radius} />}
    </g>
  );
});

export const FinishLayer = memo(function FinishLayer({
  finish,
  radius,
  seam,
}: Props & { seam: number }) {
  const id = useId();
  const silk = finish === 'silk';
  const cloth = finish === 'resist';
  const fired = finish === 'shino' || finish === 'celadon';
  return (
    <g pointerEvents="none" aria-hidden="true" fill="none">
      <defs>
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
      </defs>
      {fired && <Lip shino={finish === 'shino'} filterId={id} seam={seam} />}
      {silk && (
        <circle
          r="484"
          stroke="#76562d"
          strokeWidth="2"
          opacity=".59"
          filter={'url(#' + id + ')'}
        />
      )}
      {cloth && (
        <g stroke="#fff3d6" strokeWidth="2.1" opacity=".89">
          <circle r="479" />
          <circle r={radius + 1} />
          <circle r={radius - 4} strokeWidth="1.15" />
        </g>
      )}
      {finish === 'letter' && (
        <circle
          r={radius}
          stroke="#81543b"
          strokeWidth="1.15"
          opacity=".41"
          strokeDasharray="152 113 210 66 40 400"
          filter={'url(#' + id + ')'}
        />
      )}
    </g>
  );
});
