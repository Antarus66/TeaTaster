import type { ReactNode, ComponentPropsWithRef as Props } from 'react';
import { classes } from '../../../utils/classes';
import scroll from '../../../styles/scroll.module.css';
import styles from '../ScrollPanel/ScrollPanel.module.css';
import { WithDecoration } from '../../../utils/withDecoration';
import { Closing } from '../Closing/Closing';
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
