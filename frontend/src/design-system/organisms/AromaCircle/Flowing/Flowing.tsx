import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { flowingLayout, type AromaTree } from '@/shared/models/wheel';
import { useFlowingInspection } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { Bands } from '@/design-system/organisms/AromaCircle/Flowing/Bands';
import { Detail } from '@/design-system/organisms/AromaCircle/Flowing/Detail';
import { Surface } from '@/design-system/organisms/AromaCircle/Flowing/glaze/Surface';
import type { Choices, Drawing } from '@/design-system/organisms/AromaCircle/Flowing/types';

type Props = {
  tree: AromaTree;
  width: number;
  choices: Choices;
  miniature?: boolean;
  projection?: boolean;
};

function Dial(chart: Drawing) {
  const { layout, inspection } = chart;
  const active =
    inspection?.groupId &&
    layout.families
      .flatMap((position) => position.parts)
      .find((part) => part.group.id === inspection.groupId);
  const bands = layout.families.map((position) => (
    <Bands key={position.family.id} position={position} chart={chart} />
  ));

  return (
    <>
      <Surface layout={layout} overview={!active} />
      {bands}
      {active && <Detail chart={chart} part={active} />}
    </>
  );
}

function Interactive(props: Drawing) {
  const inspection = useFlowingInspection();
  return <Dial {...props} inspection={inspection} />;
}

export function Flowing({ tree, width, choices, miniature, projection }: Props) {
  const { i18n } = useTranslation();
  const compact = width <= 580 && !projection;
  const layout = useMemo(() => flowingLayout(tree, compact), [tree, compact]);
  const chart = { layout, choices, language: i18n.language, miniature };

  if (miniature || projection) return <Dial {...chart} />;

  return <Interactive {...chart} />;
}
