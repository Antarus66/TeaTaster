import { band } from '@/design-system/organisms/AromaCircle/Minimalist/band';

import type { MarkProps } from '@/design-system/organisms/AromaCircle/ChoiceRing';

export function MinimalistLeaf({ node, active, geometry, layout, label, miniature }: MarkProps) {
  const { angle } = geometry;
  return (
    <>
      <path
        d={band(139, 375, layout.spacing - 0.19)}
        fill={active ? 'var(--tt-color-green)' : node.getColor()}
        opacity={active ? 1 : 0.22}
      />
      {!miniature && (
        <text
          transform={'translate(0 -291) rotate(' + (angle > 180 ? 90 : -90) + ')'}
          dominantBaseline="central"
          textAnchor="middle"
          fontSize="11"
          textLength={label.length > 17 ? 95 : undefined}
          lengthAdjust="spacingAndGlyphs"
          fill={active ? 'var(--tt-color-on-green)' : 'var(--tt-color-ink)'}
          fontWeight={active ? 700 : 450}
          pointerEvents="none"
        >
          {label}
        </text>
      )}
    </>
  );
}
