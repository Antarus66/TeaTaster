import type * as C from '../../../contracts';
import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Link({ className, ...props }: C.LinkProps) {
  return <a className={classes(s.link, className)} {...props} />;
}
