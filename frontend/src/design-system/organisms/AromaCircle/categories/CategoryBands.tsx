import { useTranslation } from 'react-i18next';

import { ArcLabel } from '@/design-system';
import type { layout } from '@/shared/models/wheel';
import { categoryLabel, lowerHalf } from '@/design-system/organisms/AromaCircle/labels';
import { band, outerDividerWidth, rimRadius } from '@/design-system/organisms/AromaCircle/geometry';

const tipLengths = [90, 57, 77, 46, 68, 86, 53, 74, 50, 83, 62, 88, 59, 75];

type Categories = Pick<ReturnType<typeof layout>, 'spans' | 'levels'>;

export function CategoryBands({ spans, levels }: Categories) {
  const { i18n } = useTranslation();

  return [...spans]
    .sort((a, b) => a.depth - b.depth)
    .map(({ node, start, end, depth }, index) => {
      const angle = (start + end) / 2;
      const dividerEnd = depth ? 665 : rimRadius + tipLengths[index % tipLengths.length];
      const inner = depth ? 530 + ((depth - 1) * 135) / levels : 450;
      const outerRadius = depth ? inner + 135 / levels : 530;
      const label = node.label(i18n.language);

      return (
        <g key={node.id} data-category={node.id} role="img" aria-label={label}>
          <path
            d={band(start, end, inner, 665)}
            fill={node.getColor()}
            fillOpacity={depth && !node.color ? 0 : 0.86}
          />
          <path d={band(start, end, inner, inner + 2)} fill="currentColor" />
          <path
            transform={`rotate(${start})`}
            d={`M0 -${inner} V-${dividerEnd}`}
            stroke="currentColor"
            strokeWidth={depth ? 1 : outerDividerWidth}
          />
          <ArcLabel
            label={label}
            rotation={angle}
            reverse={lowerHalf(angle)}
            {...categoryLabel(inner, outerRadius, end - start, depth, label)}
          />
        </g>
      );
    });
}
