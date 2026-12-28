import { memo, useId } from 'react';
import { citrusInk } from '@/design-system/organisms/AromaCircle/Citrus/print/ink';
import tile from '@/design-system/organisms/AromaCircle/Citrus/print/citrus.png';

// Painted 05, the original generated study inspired by Kubo Shunman's
// Oranges and Dried Persimmons (The Met, 54727). Only the first tile of
// the second row is bundled. Its unprinted corner supplies the grain.
const source = typeof tile === 'string' ? tile : tile.src;

export const Print = memo(function Print({ radius }: { radius: number }) {
  const id = useId();
  const size = radius * 1.14;

  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <pattern
          id={id + 'grain'}
          width={86 * 1.35}
          height={86 * 1.35}
          patternUnits="userSpaceOnUse"
          viewBox="16 8 86 86"
          patternTransform="rotate(-3)"
        >
          <image href={source} width="418" height="418" />
        </pattern>
        <radialGradient id={id + 'fade'}>
          <stop offset=".68" stopColor="var(--tt-color-inverse)" />
          <stop offset=".88" stopColor="var(--tt-color-inverse)" stopOpacity=".93" />
          <stop offset="1" stopColor="var(--tt-color-inverse)" stopOpacity="0" />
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
      <circle r="484" fill={citrusInk.paper} />
      <circle r="484" fill={'url(#' + id + 'grain)'} opacity=".3" />
      <g data-fruit="" mask={'url(#' + id + 'center)'}>
        <svg
          x={-size}
          y={-size}
          width={2 * size}
          height={2 * size}
          viewBox="2 2 414 414"
          overflow="hidden"
        >
          <image href={source} width="418" height="418" />
        </svg>
      </g>
    </g>
  );
});
