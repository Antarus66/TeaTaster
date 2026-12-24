import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Link({ className, ...props }: C.LinkProps) {
  return <a className={classes(s.link, className)} {...props} />;
}
