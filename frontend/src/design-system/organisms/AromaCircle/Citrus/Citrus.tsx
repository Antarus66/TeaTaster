import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { citrusLayout, type AromaTree } from '@/shared/models/wheel';
import { useFlowingInspection } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import type { Drawing, Choices } from '@/design-system/organisms/AromaCircle/Flowing/types';
import { Sectors } from '@/design-system/organisms/AromaCircle/Citrus/Sectors';
import { Print } from '@/design-system/organisms/AromaCircle/Citrus/print/Print';
import { Plate } from '@/design-system/organisms/AromaCircle/Citrus/Plate';

type Props = {
  tree: AromaTree;
  width: number;
  choices: Choices;
  miniature?: boolean;
  projection?: boolean;
};

function PrintFace(chart: Drawing) {
  const rows = chart.layout.families.map((position) => (
    <Sectors key={position.family.id} position={position} chart={chart} />
  ));
  return (
    <g data-compact={chart.layout.compact}>
      <Print radius={chart.layout.well} />
      {rows}
    </g>
  );
}

function Inspectable(chart: Drawing) {
  const inspection = useFlowingInspection();
  return <PrintFace {...chart} inspection={inspection} />;
}

export function Citrus({ tree, width, choices, miniature, projection }: Props) {
  const { i18n } = useTranslation();
  const compact = width <= 620 && !projection;
  const layout = useMemo(() => citrusLayout(tree, compact), [tree, compact]);
  const chart = { layout, choices, language: i18n.language, miniature };

  if (projection) return <Plate {...chart} />;

  if (miniature) return <PrintFace {...chart} />;

  return <Inspectable {...chart} />;
}
