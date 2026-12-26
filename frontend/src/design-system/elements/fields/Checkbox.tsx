import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Checkbox({ className, ...props }: C.CheckboxProps) {
  return <input className={classes(s.checkbox, className)} {...props} type="checkbox" />;
}
