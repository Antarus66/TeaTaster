import { useTranslation } from 'react-i18next';

import { ArcLabel } from '@/design-system';
import type { layout } from '@/shared/models/wheel';
import { categoryLabel, lowerHalf } from '@/design-system/organisms/AromaCircle/labels';
import { band } from '@/design-system/organisms/AromaCircle/geometry';

import styles from '@/design-system/organisms/AromaCircle/AromaCircle.module.css';

type FamilyProps = { spans: ReturnType<typeof layout>['spans']; selected: string[] };

export function FamilyLabels({ spans, selected }: FamilyProps) {
  const { i18n } = useTranslation();
  const labels = spans
    .filter((span) => !span.depth)
    .map(({ node, start, end }) => {
      const angle = (start + end) / 2;
      const label = node.label(i18n.language);
      const active = node.leaves().some((leaf) => selected.includes(leaf.id));

      return (
        <g key={node.id} data-family={node.id}>
          <path
            d={band(start, end, 586, 665)}
            fill={node.getColor()}
            fillOpacity={active ? 0.86 : 0.33}
            stroke="currentColor"
            strokeOpacity=".64"
            strokeWidth="1.5"
          />
          <ArcLabel
            label={label}
            rotation={angle}
            reverse={lowerHalf(angle)}
            {...categoryLabel(586, 665, end - start, 0, label)}
          />
        </g>
      );
    });

  return <g className={styles.families}>{labels}</g>;
}
