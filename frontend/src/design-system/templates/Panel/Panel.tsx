import type { ComponentPropsWithRef as Props } from 'react';

import { classes } from '../../utils/classes';

import s from '../../styles/components.module.css';
import scroll from '../../styles/scroll.module.css';

export function Panel({ variant, className, ...props }: Props<'section'> & { variant?: 'scroll' }) {
  const panel = variant === 'scroll' ? scroll.panel : classes(s.surface, s.panel);
  return <section className={classes(panel, className)} {...props} />;
}
