import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { flowingLayout, type AromaTree, type FamilyDrawing } from '@/shared/models/wheel';
import { useFlowingInspection } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import { CloudyMountains } from '@/design-system/wheels/designs/CloudyMountains/wheel/CloudyMountains/CloudyMountains';
import { Bands } from '@/design-system/wheels/designs/GlazedCup/Flowing/Bands';
import { Detail } from '@/design-system/wheels/designs/GlazedCup/Flowing/Detail';
import { Surface } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/Surface';
import type { Choices, Drawing } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';

type Props = {
  tree: AromaTree;
  face: FamilyDrawing;
  compact: boolean;
  inspect: boolean;
  choices: Choices;
  miniature?: boolean;
  projection?: boolean;
};

function Dial(chart: Drawing) {
  const { layout, inspection } = chart;

  if (layout.drawing === 'cloudy-mountains') return <CloudyMountains {...chart} />;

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

// Keep the landscape mounted when its compact inspection controls disappear.
function Interactive({ inspect, ...props }: Drawing & { inspect: boolean }) {
  const inspection = useFlowingInspection();
  return <Dial {...props} inspection={inspect ? inspection : undefined} />;
}

export function Flowing({ tree, compact, face, choices, miniature, projection, inspect }: Props) {
  const { i18n } = useTranslation();
  const layout = useMemo(() => flowingLayout(tree, compact, face), [tree, compact, face]);
  const chart = { layout, choices, language: i18n.language, miniature };

  if (miniature || projection) return <Dial {...chart} />;

  return <Interactive {...chart} inspect={inspect} />;
}
