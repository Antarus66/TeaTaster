import type { ScrollPanelProps } from '../../../contracts';
import { classes } from '../../../utils/classes';
import { Heading } from '../../../elements/content/Heading/Heading';
import { Panel } from '../../../templates/Panel/Panel';
import { Closing } from '../Closing/Closing';

import scroll from '../../../styles/scroll.module.css';
import styles from './ScrollPanel.module.css';

export function ScrollPanel({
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
    <div className={classes(styles.frame, className)} data-compact={compact}>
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
