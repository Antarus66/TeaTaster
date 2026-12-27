import { createContext, useContext, useState } from 'react';
import { permitted, type TastingStyle } from '@/design-system/profile/styles/catalog';

type Appearance = { style: TastingStyle; recover?: () => void };
export const AppearanceContext = createContext<Appearance>({ style: 'classic' });
export const useAppearance = () => useContext(AppearanceContext);

// Access belongs to the account. The selected artwork belongs only to this mounted workspace.
export function useAppearanceChoice(identity: string, granted: boolean) {
  const [choice, set] = useState<{ identity: string; style: TastingStyle; failed?: boolean }>({
    identity,
    style: 'classic',
  });
  const current = identity === choice.identity && permitted(choice.style, granted);

  if (!current) set({ identity, style: 'classic' });

  const style = current ? choice.style : 'classic';
  function change(next: TastingStyle) {
    if (permitted(next, granted)) set({ identity, style: next });
  }
  function recover() {
    set({ identity, style: 'classic', failed: true });
  }
  return { style, change, recover, failed: current && choice.failed };
}
