import { ChoiceRing } from '@/design-system/wheels/rendering/ChoiceRing';
import { band, outerDividerWidth, rimRadius } from '@/design-system/organisms/AromaCircle/geometry';
import { CategoryBands } from '@/design-system/organisms/AromaCircle/categories/CategoryBands';
import { FamilyLabels } from '@/design-system/organisms/AromaCircle/categories/FamilyLabels';
import type { FaceProps } from '@/design-system/wheels/rendering/faceTypes';

export function TeaRoom({ model, choices, projection }: FaceProps) {
  const { outer, taste, character, spans, levels } = model;
  const { selected } = choices;
  return (
    <>
      <g>
        {character.length > 0 && (
          <path fill="var(--tt-wheel-blush)" opacity=".58" d={band(180, 360, 122, 326)} />
        )}
        <CategoryBands spans={spans} levels={levels} />
        <ChoiceRing nodes={outer} ring="outer" {...choices} />
        <ChoiceRing nodes={taste} ring="taste" {...choices} />
        <ChoiceRing nodes={character} ring="character" {...choices} />
        <circle
          r={rimRadius}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="5 2"
          pointerEvents="none"
        />
        <g aria-hidden="true">
          <rect x="-68" y="-68" width="136" height="136" fill="transparent" />
          <path
            d="M-10 50 L13 -65 M-48 40 L32 -27 M-42 -5 L64 8 M-49 -36 L32 24 M-12 -32 L21 56"
            stroke="currentColor"
            strokeWidth={outerDividerWidth}
            strokeLinecap="round"
          />
        </g>
      </g>
      {projection && <FamilyLabels spans={spans} selected={selected} />}
    </>
  );
}
