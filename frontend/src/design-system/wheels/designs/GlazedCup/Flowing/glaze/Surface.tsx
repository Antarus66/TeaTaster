import { memo, useEffect, useId, useState } from 'react';
import { band } from '@/design-system/organisms/AromaCircle/geometry';
import type { Layout } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import {
  baseHighlight,
  surface,
} from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/paint';
import { silk } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import { WhiteGlaze } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/WhiteGlaze';
import { flowingWash } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/flow';

export function shoulder(layout: Layout) {
  return layout.well + (layout.rim - layout.well) * baseHighlight;
}

// A transparent layer carries each hue through its aromas and fades at the reflection.
const Wash = memo(function Wash({ layout }: { layout: Layout }) {
  const prefix = useId();
  const { rim, split, compact } = layout;
  const start = shoulder(layout);
  const fields = layout.families.flatMap(({ parts, index }) =>
    parts.map((part, i) => {
      const id = prefix + index + '-' + i;
      const shape = flowingWash(parts, i, start - 12, rim, compact);
      const tint = part.group.getColor();
      return (
        <g key={id} transform={`rotate(${part.angle})`}>
          <defs>
            <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={rim}>
              <stop offset={(start - 12) / rim} stopColor={tint} stopOpacity="0" />
              <stop offset={(start + 23) / rim} stopColor={tint} stopOpacity="0.62" />
              <stop offset={(split - 12) / rim} stopColor={tint} stopOpacity="0.79" />
              <stop offset={split / rim} stopColor={tint} stopOpacity="0.62" />
              {!compact && <stop offset={(split + 5) / rim} stopColor={tint} stopOpacity="0.24" />}
              {!compact && <stop offset="0.86" stopColor={tint} stopOpacity="0.32" />}
              {!compact && <stop offset="1" stopColor={tint} stopOpacity="0.15" />}
            </radialGradient>
          </defs>
          <path d={shape} fill={'url(#' + id + ')'} />
        </g>
      );
    }),
  );

  // Diffuse just the layer of pigment, below the family lines and lettering.
  return (
    <g>
      <defs>
        <filter id={prefix} colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={compact ? 2.05 : 1.45} />
        </filter>
      </defs>
      <g data-flowing-washes="" filter={'url(#' + prefix + ')'}>
        {fields}
      </g>
    </g>
  );
});

// Draw an immediately legible vector wheel while the procedural surface paints.
// Retain it when a browser has no usable canvas.
const Bowl = memo(function Bowl({ layout }: { layout: Layout }) {
  const { rim } = layout;
  const [image, setImage] = useState<{ layout: Layout; url: string }>();
  useEffect(() => {
    let active = true;
    surface(layout).then((url) => {
      if (active && url) setImage({ layout, url });
    });
    return () => {
      active = false;
    };
  }, [layout]);

  if (image?.layout === layout) {
    return <image x={-rim} y={-rim} width={rim * 2} height={rim * 2} href={image.url} />;
  }

  const pigments = layout.families.map(({ family, angle, span }) => (
    <path
      key={family.id}
      d={band(angle - span / 2, angle + span / 2, 0, rim)}
      fill={family.getColor()}
      opacity={0.55}
    />
  ));
  return (
    <g>
      <circle r={rim} fill={silk} />
      {pigments}
    </g>
  );
});

type Props = { layout: Layout; overview: boolean };

export const Surface = memo(function Surface({ layout, overview }: Props) {
  const id = useId();
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={band(0, 360, overview ? 0 : layout.well, layout.rim)} clipRule="evenodd" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <Bowl layout={layout} />
        <Wash layout={layout} />
        <WhiteGlaze layout={layout} base={overview ? shoulder(layout) : undefined} />
      </g>
    </g>
  );
});
