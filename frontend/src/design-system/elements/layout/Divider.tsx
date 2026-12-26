import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Divider({ className, ...props }: Props<'hr'>) {
  return <hr className={classes(s.divider, className)} {...props} />;
}
