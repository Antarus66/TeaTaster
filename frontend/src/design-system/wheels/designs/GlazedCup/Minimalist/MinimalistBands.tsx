import { useTranslation } from 'react-i18next';
import { ArcLabel } from '@/design-system';
import type { Span } from '@/shared/models/wheel';

import { band } from '@/design-system/wheels/designs/GlazedCup/Minimalist/band';

function Sprig() {
  return (
    <g fill="none" stroke="var(--tt-color-green)" strokeWidth="3" strokeLinecap="round">
      <circle r="126" strokeWidth="1" opacity="0.5" />
      <path d="M-39 64 Q-10 34 15 -31 M-8 20 Q-67 7 -59 -56 Q-10 -41 -8 20 M-8 20 Q-32 -19 -44 -32" />
      <path d="M3 0 Q1 -64 65 -81 Q64 -21 3 0 M3 0 Q23 -41 47 -61 M-18 37 Q19 -7 78 15 Q41 59 -18 37 M-18 37 Q13 22 55 21" />
    </g>
  );
}

type Bands = {
  spans: Span[];
  levels: number;
  miniature?: boolean;
  sprig: boolean;
};

export function MinimalistBands({ spans, levels, miniature, sprig }: Bands) {
  const { i18n } = useTranslation();
  const layer = 94 / levels;
  const rings = spans.map(({ node, start, end, depth }) => {
    const angle = (start + end) / 2;
    const label = node.label(i18n.language);
    const span = end - start;
    const radius = 381 + layer * (levels - depth - 1);
    return (
      <g
        key={node.id}
        data-category={node.id}
        role="img"
        aria-label={label}
        transform={'rotate(' + angle + ')'}
      >
        <path d={band(radius, radius + layer, span - 0.6)} fill={node.getColor()} opacity=".48" />
        {depth === 0 && <path d={band(482, 490, span - 0.65)} fill={node.getColor()} />}
        {!miniature && (
          <ArcLabel
            radius={radius + layer / 2 + 2}
            reverse={angle > 90 && angle < 270}
            label={label}
            size={Math.min(22, layer * 0.65)}
            length={Math.min(label.length * 11.6, span * 6.4)}
            weight={525}
          />
        )}
      </g>
    );
  });
  return (
    <>
      {rings}
      {sprig && <Sprig />}
    </>
  );
}
