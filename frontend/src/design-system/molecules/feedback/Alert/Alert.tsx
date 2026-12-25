import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Alert({ className, ...props }: Props<'div'>) {
  return <div role="alert" className={classes(s.error, className)} {...props} />;
}
