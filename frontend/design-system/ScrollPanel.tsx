import type { ScrollPanelProps } from './contracts';
import type { ReactNode, ComponentPropsWithRef as Props } from 'react';
import { classes, Heading, Button } from './atoms';
import { Panel } from './layout';
import scroll from './Scroll.module.css';
import styles from './ScrollPanel.module.css';

function Closing({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div aria-hidden="true" inert className={styles.closing}>
      <div>{children}</div>
    </div>
  );
}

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

// A nested form or tray can own the spare space in its own scroll region.
type WithDecoration = { decoration?: ReactNode };

export function ScrollForm({
  children,
  className,
  decoration,
  footer,
  ...props
}: Props<'form'> & WithDecoration & { footer?: ReactNode }) {
  return (
    <form {...props} className={classes(scroll.form, styles.form, className)}>
      {children}
      <Closing>{decoration}</Closing>
      {footer}
    </form>
  );
}

export function ScrollTray({
  children,
  className,
  decoration,
  ...props
}: Props<'div'> & WithDecoration) {
  return (
    <div {...props} className={classes(scroll.tray, styles.tray, className)}>
      {children}
      <Closing>{decoration}</Closing>
    </div>
  );
}

export function ScrollSummary({ className, ...props }: Props<typeof Button>) {
  return <Button className={classes(scroll.summary, className)} {...props} />;
}

export function ScrollToolbar({ className, ...props }: Props<'div'>) {
  return <div className={classes(scroll.tracking, className)} {...props} />;
}
