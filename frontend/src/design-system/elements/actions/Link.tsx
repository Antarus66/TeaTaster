import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Link({ className, ...props }: C.LinkProps) {
  return <a className={classes(s.link, className)} {...props} />;
}
