import type { ComponentPropsWithRef } from 'react';

import { classes } from '../../../utils/classes';

import s from '../../../styles/profileControls.module.css';

// One persistent panel can host a transitioning scene or a scrollable list.
export function TabPanel({
  id,
  value,
  className,
  ...props
}: ComponentPropsWithRef<'div'> & { id: string; value: string }) {
  return (
    <div
      tabIndex={0}
      {...props}
      role="tabpanel"
      id={id + '-panel'}
      aria-labelledby={id + '-tab-' + value}
      className={classes(s.content, className)}
    />
  );
}
