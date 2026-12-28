import { createContext, useContext, useState } from 'react';
import { resolveDrawing, familyDrawing, type FamilyDrawing } from '@/shared/models/wheel';
import { included, isPremium, type TastingStyle } from '@/design-system/profile/styles/catalog';
import type { WheelEdition } from '@/shared/types/wheel';
import type { ProfileRoute } from '@/shared/types/profile';

type Appearance = { style: TastingStyle; face?: FamilyDrawing; recover?: () => void };
export const AppearanceContext = createContext<Appearance>({ style: 'classic' });
export const useAppearance = () => useContext(AppearanceContext);

export function drawing(
  edition: WheelEdition | undefined,
  mode: ProfileRoute['mode'],
  revision?: number,
) {
  const face = resolveDrawing(edition, revision);

  if (!face) return;

  if (face === 'cloudy-mountains') return face;

  if (face === 'flowing') return 'minimalist';

  if (!edition) return 'classic';

  if (isPremium(edition.style) && mode === 'review') return edition.style;

  return included.find((key) => key === edition.style);
}

// A published edition controls the drawing. Only a rendering failure is local to the workspace.
export function useEditionAppearance(
  edition: WheelEdition | undefined,
  mode: ProfileRoute['mode'],
  revision?: number,
) {
  const [unavailable, setUnavailable] = useState<WheelEdition>();
  const style = drawing(edition, mode, revision);
  const failed = !style || (!!unavailable && unavailable === edition);
  function recover() {
    setUnavailable(edition);
  }
  return {
    style: failed ? ('classic' as const) : style,
    face: failed ? undefined : familyDrawing(edition, revision),
    recover,
    failed,
  };
}
