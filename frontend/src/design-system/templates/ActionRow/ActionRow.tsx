import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '../../utils/classes';

import s from '../../styles/components.module.css';

export function ActionRow({ className, ...props }: Props<'div'>) {
  return <div className={classes(s.row, className)} {...props} />;
}
