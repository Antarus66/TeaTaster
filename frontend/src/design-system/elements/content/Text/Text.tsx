import type * as C from '../../../contracts';
import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Text({ tone = 'body', className, ...props }: C.TextProps) {
  return <span className={classes(s.body, s[tone], className)} {...props} />;
}
