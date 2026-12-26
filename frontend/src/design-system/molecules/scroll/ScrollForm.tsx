import type { ComponentPropsWithRef as Props, ReactNode } from 'react';

import { classes } from '@/design-system/utils/classes';
import type { WithDecoration } from '@/design-system/utils/withDecoration';
import { Closing } from '@/design-system/molecules/scroll/Closing';

import scroll from '@/design-system/styles/scroll.module.css';
import styles from '@/design-system/molecules/scroll/ScrollPanel/ScrollPanel.module.css';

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
