import { createContext, useContext, useState } from 'react';
import { identifiesCitrus, isCitrus, isFlowing } from '@/shared/models/wheel';
import { included, isPremium, type TastingStyle } from '@/design-system/profile/styles/catalog';
import type { WheelEdition } from '@/shared/types/wheel';
import type { ProfileRoute } from '@/shared/types/profile';

type Appearance = { style: TastingStyle; flowing?: boolean; recover?: () => void };
export const AppearanceContext = createContext<Appearance>({ style: 'classic' });
export const useAppearance = () => useContext(AppearanceContext);

export function drawing(
  edition: WheelEdition | undefined,
  mode: ProfileRoute['mode'],
  revision?: number,
) {
  if (isCitrus(edition, revision)) return 'citrus';

  if (identifiesCitrus(edition)) return;

  if (isFlowing(edition, revision)) return 'minimalist';

  if (revision !== undefined && revision !== 1 && revision !== 2) return;

  if (!edition) return 'classic';

  if (edition.artwork_version !== 1) return;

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
    flowing: isFlowing(edition, revision),
    recover,
    failed,
  };
}
