import type { ReactNode } from 'react';

import { Heading } from '@/design-system/elements/content/Heading';
import { Icon } from '@/design-system/elements/content/Icon';
import { Panel } from '@/design-system/templates/Panel';

import styles from '@/design-system/templates/Spread/Spread.module.css';

type SpreadProps = {
  title: string;
  subtitle?: string;
  compactTitle?: boolean;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function Spread({
  title,
  subtitle,
  compactTitle,
  description,
  children,
  footer,
}: SpreadProps) {
  return (
    <div className={styles.frame}>
      <main className={styles.spread}>
        <div className={styles.intro}>
          {subtitle && (
            <div className={styles.subtitle}>
              <Icon glyph="Leaf" />
              {subtitle}
            </div>
          )}
          <Heading
            level={1}
            size="display"
            tabIndex={-1}
            className={compactTitle ? styles.compactTitle : undefined}
          >
            {title}
          </Heading>
          {description && <p>{description}</p>}
        </div>
        <Panel className={styles.panel}>{children}</Panel>
      </main>
      {footer}
    </div>
  );
}
