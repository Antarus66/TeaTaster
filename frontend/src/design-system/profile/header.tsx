import { createContext, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import styles from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';

// A target belongs to exactly one layout, including the public, provider-free header.
const Header = createContext<{
  slot: HTMLDivElement | null;
  bind: (slot: HTMLDivElement | null) => void;
} | null>(null);

export function ProfileHeaderScope({ children }: { children: ReactNode }) {
  const [slot, bind] = useState<HTMLDivElement | null>(null);
  return <Header.Provider value={{ slot, bind }}>{children}</Header.Provider>;
}

export function ProfileHeaderSlot() {
  const bind = useContext(Header)?.bind;

  if (!bind) return null;

  return <div ref={bind} className={styles.slot} />;
}

export function HeaderTabs({ children }: { children: ReactNode }) {
  const header = useContext(Header);

  if (!header) return children;

  return header.slot && createPortal(children, header.slot);
}
