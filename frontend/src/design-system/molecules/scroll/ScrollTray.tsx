import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';
import type { WithDecoration } from '@/design-system/utils/withDecoration';
import { Closing } from '@/design-system/molecules/scroll/Closing';

import scroll from '@/design-system/styles/scroll.module.css';
import styles from '@/design-system/molecules/scroll/ScrollPanel/ScrollPanel.module.css';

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
