import type { ScrollPanelProps } from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';
import { Heading } from '@/design-system/elements/content/Heading';
import { Panel } from '@/design-system/templates/Panel';
import { Closing } from '@/design-system/molecules/scroll/Closing';

import scroll from '@/design-system/styles/scroll.module.css';
import styles from '@/design-system/molecules/scroll/ScrollPanel/ScrollPanel.module.css';

export function ScrollPanel({
  appearance = 'woven',
  title,
  children,
  toolbar,
  decoration,
  footer,
  compact,
  hideTitle,
  className,
  ref,
  tabIndex,
}: ScrollPanelProps) {
  return (
    <div
      className={classes(styles.frame, className)}
      data-compact={compact}
      data-appearance={appearance}
    >
      <Panel
        variant="scroll"
        className={styles.sheet}
        aria-label={title}
        ref={ref}
        tabIndex={tabIndex}
      >
        {!hideTitle && <Heading>{title}</Heading>}
        {toolbar}
        {children}
        <Closing>{decoration}</Closing>
        {footer}
      </Panel>
      <span className={scroll.rollers} aria-hidden="true" />
    </div>
  );
}
