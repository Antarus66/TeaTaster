import type * as C from '../../../contracts';
import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Checkbox({ className, ...props }: C.CheckboxProps) {
  return <input className={classes(s.checkbox, className)} {...props} type="checkbox" />;
}
