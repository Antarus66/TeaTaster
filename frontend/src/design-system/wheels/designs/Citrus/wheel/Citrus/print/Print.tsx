import { memo, useId } from 'react';
import { citrusInk } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/print/ink';
import tile from '@/design-system/wheels/designs/Citrus/wheel/Citrus/print/citrus.png';

// Painted 05, the original generated study inspired by Kubo Shunman's
// Oranges and Dried Persimmons (The Met, 54727). Only the first tile of
// the second row is bundled.
const source = typeof tile === 'string' ? tile : tile.src;
const fruitCrop = 414;
const wheelPaper = { x: 192, y: 8, width: 168, height: 80, opacity: 0.73 };
const profilePaper = { x: 16, y: 8, width: 86, height: 86, opacity: 0.3 };

function Paper({ diameter, projection }: { diameter: number; projection?: boolean }) {
  const id = useId();
  const paper = projection ? profilePaper : wheelPaper;
  // Carry the unpainted strip above the fruit across the wheel at the illustration's scale.
  const scale = projection ? 1.35 : diameter / fruitCrop;

  return (
    <>
      <defs>
        {/* Lift the strip's mean to the original paper tone while retaining its grain. */}
        {!projection && (
          <filter id={id + 'tone'} colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="linear" intercept={16 / 255} />
              <feFuncG type="linear" intercept={25 / 255} />
              <feFuncB type="linear" intercept={31 / 255} />
            </feComponentTransfer>
          </filter>
        )}
        <pattern
          id={id + 'grain'}
          width={paper.width * scale}
          height={paper.height * scale}
          patternUnits="userSpaceOnUse"
          viewBox={`${paper.x} ${paper.y} ${paper.width} ${paper.height}`}
          patternTransform={projection ? 'rotate(-3)' : undefined}
        >
          <image
            href={source}
            width="418"
            height="418"
            filter={projection ? undefined : 'url(#' + id + 'tone)'}
          />
        </pattern>
      </defs>
      <circle r="484" fill={citrusInk.paper} />
      <circle r="484" fill={'url(#' + id + 'grain)'} opacity={paper.opacity} />
    </>
  );
}

type Props = { radius: number; projection?: boolean };

export const Print = memo(function Print({ radius, projection }: Props) {
  const id = useId();
  const size = radius * 1.14;

  return (
    <g pointerEvents="none" aria-hidden="true">
      <Paper diameter={2 * size} projection={projection} />
      <defs>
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
      <g data-fruit="" mask={'url(#' + id + 'center)'}>
        <svg
          x={-size}
          y={-size}
          width={2 * size}
          height={2 * size}
          viewBox={`2 2 ${fruitCrop} ${fruitCrop}`}
          overflow="hidden"
        >
          <image href={source} width="418" height="418" />
        </svg>
      </g>
    </g>
  );
});
