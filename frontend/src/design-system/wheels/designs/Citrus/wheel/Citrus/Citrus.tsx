import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { citrusLayout, type AromaTree } from '@/shared/models/wheel';
import { useFlowingInspection } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import type { Drawing, Choices } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import { Sectors } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/Sectors';
import { Print } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/print/Print';
import { Plate } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/Plate';

type Props = {
  tree: AromaTree;
  compact: boolean;
  inspect: boolean;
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

export function Citrus({ tree, compact, choices, miniature, projection, inspect }: Props) {
  const { i18n } = useTranslation();
  const layout = useMemo(() => citrusLayout(tree, compact), [tree, compact]);
  const chart = { layout, choices, language: i18n.language, miniature };

  if (projection) return <Plate {...chart} />;

  if (!inspect) return <PrintFace {...chart} />;

  return <Inspectable {...chart} />;
}
