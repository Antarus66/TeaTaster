import { memo, useId, useState } from 'react';
import painting from '@/design-system/assets/paper/cloudy-mountains.png';

const source = typeof painting === 'string' ? painting : painting.src;

// The image is the inset center cell of the original sheet, in local wheel coordinates.
export const Landscape = memo(function Landscape({ radius }: { radius: number }) {
  const [missing, setMissing] = useState(false);
  const id = useId();
  const half = radius * 1.25;
  const fade = 1.23;
  const unavailable = () => setMissing(true);

  if (missing) return null;

  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <radialGradient id={id + 'fog'}>
          <stop offset={0.6 / fade} stopColor="white" />
          <stop offset={0.78 / fade} stopColor="white" stopOpacity=".84" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask
          id={id + 'mask'}
          maskUnits="userSpaceOnUse"
          x={-half}
          y={-half}
          width={2 * half}
          height={2 * half}
        >
          <circle r={radius * fade} fill={'url(#' + id + 'fog)'} />
        </mask>
      </defs>
      <image
        x={-half}
        y={-half}
        width={2 * half}
        height={2 * half}
        opacity={0.91}
        mask={'url(#' + id + 'mask)'}
        href={source}
        onError={unavailable}
      />
    </g>
  );
});
