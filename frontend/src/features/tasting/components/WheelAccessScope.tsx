import { createContext, useContext, type ReactNode } from 'react';

type Access = Readonly<{ granted: boolean; generation: number }>;
const WheelAccess = createContext<Access | undefined>(undefined);

export function WheelAccessScope({ access, children }: { access?: Access; children: ReactNode }) {
  return <WheelAccess.Provider value={access}>{children}</WheelAccess.Provider>;
}

export function useWheelAccess() {
  return useContext(WheelAccess);
}
