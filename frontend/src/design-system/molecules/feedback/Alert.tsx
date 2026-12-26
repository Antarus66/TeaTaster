import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Alert({ className, ...props }: Props<'div'>) {
  return <div role="alert" className={classes(s.error, className)} {...props} />;
}
