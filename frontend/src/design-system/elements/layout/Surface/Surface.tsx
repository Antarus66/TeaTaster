import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Surface({ variant, className, ...props }: Props<'div'> & { variant?: 'paper' }) {
  const surface = variant === 'paper' ? s.paper : s.surface;

  return (
    <div
      data-paper={variant === 'paper' ? '' : undefined}
      className={classes(surface, className)}
      {...props}
    />
  );
}
