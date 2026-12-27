import { createContext, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import styles from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace.module.css';

// A target belongs to exactly one layout, including the public, provider-free header.
export type StyleAccess = { granted: boolean; generation: number };
const Header = createContext<{
  access?: StyleAccess;
  gallery: HTMLDivElement | null;
  bindGallery: (slot: HTMLDivElement | null) => void;
  slot: HTMLDivElement | null;
  bind: (slot: HTMLDivElement | null) => void;
} | null>(null);

export function ProfileHeaderScope({
  children,
  access,
}: {
  children: ReactNode;
  access?: StyleAccess;
}) {
  const [gallery, bindGallery] = useState<HTMLDivElement | null>(null);
  const [slot, bind] = useState<HTMLDivElement | null>(null);
  return (
    <Header.Provider value={{ slot, bind, gallery, bindGallery, access }}>
      {children}
    </Header.Provider>
  );
}

export function ProfileHeaderSlot() {
  const header = useContext(Header);

  if (!header) return null;

  const { bind, bindGallery, access } = header;

  return (
    <>
      <div ref={bind} className={styles.slot} />
      {access && <div ref={bindGallery} className={styles.gallery} />}
    </>
  );
}

export function useStyleHeader() {
  const header = useContext(Header);
  return { access: header?.access, slot: header?.gallery };
}

export function HeaderTabs({ children }: { children: ReactNode }) {
  const header = useContext(Header);

  if (!header) return children;

  return header.slot && createPortal(children, header.slot);
}
