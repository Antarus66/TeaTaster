import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';

import scroll from '@/design-system/styles/scroll.module.css';

export function ScrollToolbar({ className, ...props }: Props<'div'>) {
  return <div className={classes(scroll.tracking, className)} {...props} />;
}
