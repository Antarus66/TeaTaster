import art from '@/design-system/wheels/designs/Shino/wheel/Shino/shino.json';
import { memo, useId } from 'react';
import painting from '@/design-system/wheels/designs/Shino/wheel/Shino/paintings.png';

// Original digital study, Shino tile on the bottom right of the approved sheet.
// Keep the texture and the bridge at their original coordinates.
const source = typeof painting === 'string' ? painting : painting.src;
export const Clay = memo(function Clay({ radius }: { radius: number }) {
  const id = useId();
  const size = radius * 1.16;
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <pattern
          id={id + 'clay'}
          width="172.8"
          height="172.8"
          patternUnits="userSpaceOnUse"
          viewBox="1045 848 128 128"
          patternTransform="rotate(-3)"
        >
          <image href={source} width="1254" height="1254" />
        </pattern>
        <radialGradient id={id + 'fade'}>
          <stop offset=".68" stopColor={art.mask} />
          <stop offset=".88" stopColor={art.mask} stopOpacity=".93" />
          <stop offset="1" stopColor={art.mask} stopOpacity="0" />
        </radialGradient>
        <mask
          id={id + 'bridge'}
          maskUnits="userSpaceOnUse"
          x={-size}
          y={-size}
          width={size * 2}
          height={size * 2}
        >
          <circle r={size} fill={'url(#' + id + 'fade)'} />
        </mask>
      </defs>
      <circle r="484" fill={art.paper} />
      <circle r="484" opacity=".38" fill={'url(#' + id + 'clay)'} />
      <g data-bridge="" mask={'url(#' + id + 'bridge)'}>
        <svg
          x={-size}
          y={-size}
          width={size * 2}
          height={size * 2}
          viewBox="838 838 414 414"
          overflow="hidden"
        >
          <image href={source} width="1254" height="1254" />
        </svg>
      </g>
    </g>
  );
});
