import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Checkbox({ className, ...props }: C.CheckboxProps) {
  return <input className={classes(s.checkbox, className)} {...props} type="checkbox" />;
}
