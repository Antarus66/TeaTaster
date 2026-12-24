import { type ComponentPropsWithRef as Props } from 'react';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Divider({ className, ...props }: Props<'hr'>) {
  return <hr className={classes(s.divider, className)} {...props} />;
}
