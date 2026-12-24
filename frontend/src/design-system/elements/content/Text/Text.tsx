import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Text({ tone = 'body', className, ...props }: C.TextProps) {
  return <span className={classes(s.body, s[tone], className)} {...props} />;
}
