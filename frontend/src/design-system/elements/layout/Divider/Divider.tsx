import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Divider({ className, ...props }: Props<'hr'>) {
  return <hr className={classes(s.divider, className)} {...props} />;
}
