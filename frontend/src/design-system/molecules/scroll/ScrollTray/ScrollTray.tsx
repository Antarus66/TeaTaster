import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '../../../utils/classes';
import type { WithDecoration } from '../../../utils/withDecoration';
import { Closing } from '../Closing/Closing';

import scroll from '../../../styles/scroll.module.css';
import styles from '../ScrollPanel/ScrollPanel.module.css';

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
