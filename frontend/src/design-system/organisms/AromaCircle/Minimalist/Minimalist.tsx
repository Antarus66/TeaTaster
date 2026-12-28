import type { ComponentProps } from 'react';
import type { layout } from '@/shared/models/wheel';
import { ChoiceRing } from '@/design-system/organisms/AromaCircle/ChoiceRing';
import { MinimalistBands } from '@/design-system/organisms/AromaCircle/Minimalist/MinimalistBands';
import { MinimalistLeaf } from '@/design-system/organisms/AromaCircle/Minimalist/MinimalistLeaf';

type Props = {
  model: ReturnType<typeof layout>;
  choices: Pick<ComponentProps<typeof ChoiceRing>, 'selected' | 'onPick' | 'onPreview' | 'onLeave'>;
  miniature?: boolean;
};

export function Minimalist({ model, choices, miniature }: Props) {
  const { outer, taste, character, spans, levels } = model;
  const inner = taste.length > 0 || character.length > 0;
  return (
    <>
      <MinimalistBands spans={spans} levels={levels} miniature={miniature} sprig={!inner} />
      <ChoiceRing
        nodes={outer}
        ring="outer"
        Mark={MinimalistLeaf}
        miniature={miniature}
        {...choices}
      />
      {inner && (
        <g transform="scale(.29)">
          <ChoiceRing nodes={taste} ring="taste" {...choices} />
          <ChoiceRing nodes={character} ring="character" {...choices} />
        </g>
      )}
    </>
  );
}
