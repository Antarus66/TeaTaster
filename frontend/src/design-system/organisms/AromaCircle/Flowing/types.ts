import type { ComponentProps } from 'react';
import type { flowingLayout } from '@/shared/models/wheel';
import type { ChoiceRing } from '@/design-system/organisms/AromaCircle/ChoiceRing';
import type { useFlowingInspection } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';

export type Layout = ReturnType<typeof flowingLayout>;
export type Wedge = Layout['families'][number];
export type Section = Wedge['parts'][number];
export type Choices = Pick<
  ComponentProps<typeof ChoiceRing>,
  'selected' | 'onPick' | 'onPreview' | 'onLeave'
>;
export type Inspection = ReturnType<typeof useFlowingInspection>;
export type Drawing = {
  layout: Layout;
  choices: Choices;
  language: string;
  inspection?: Inspection;
  miniature?: boolean;
};
