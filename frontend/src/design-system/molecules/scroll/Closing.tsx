import type { ReactNode } from 'react';

import styles from '@/design-system/molecules/scroll/ScrollPanel/ScrollPanel.module.css';

export function Closing({ children }: { children: ReactNode }) {
  if (!children) return null;

  return (
    <div aria-hidden="true" inert className={styles.closing}>
      <div>{children}</div>
    </div>
  );
}
