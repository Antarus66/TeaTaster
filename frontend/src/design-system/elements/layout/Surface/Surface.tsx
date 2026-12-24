import { type ComponentPropsWithRef as Props } from 'react';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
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
