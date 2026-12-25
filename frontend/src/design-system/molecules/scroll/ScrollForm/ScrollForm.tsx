import type { ComponentPropsWithRef as Props, ReactNode } from 'react';

import { classes } from '../../../utils/classes';
import type { WithDecoration } from '../../../utils/withDecoration';
import { Closing } from '../Closing/Closing';

import scroll from '../../../styles/scroll.module.css';
import styles from '../ScrollPanel/ScrollPanel.module.css';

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
