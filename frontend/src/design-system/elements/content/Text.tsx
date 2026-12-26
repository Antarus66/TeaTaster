import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Text({ tone = 'body', className, ...props }: C.TextProps) {
  return <span className={classes(s.body, s[tone], className)} {...props} />;
}
