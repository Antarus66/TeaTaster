import type { InkBands } from '@/design-system/wheels/designs/InkCurrents/wheel/Currents/Bands';
import type { AromaTree, layout } from '@/shared/models/wheel';
import type { Choices } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import type { ProfileGroup } from '@/shared/types/profile';
import type { Editor } from '@/design-system/wheels/interaction/useIntensity';
import type { CategoryDestination } from '@/design-system/organisms/AromaCircle/categories/presentation';

export type FaceProps = Readonly<{
  tree: AromaTree;
  model: ReturnType<typeof layout>;
  choices: Choices;
  compact: boolean;
  mini?: boolean;
  projection?: boolean;
  intensity?: Editor;
  inkBands?: InkBands;
  destination: CategoryDestination;
  infusion?: ProfileGroup;
  fanOpening?: number;
}>;
