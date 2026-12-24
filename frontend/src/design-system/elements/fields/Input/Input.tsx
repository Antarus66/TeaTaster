import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Input({ density, className, ...props }: C.InputProps) {
  return (
    <input
      data-density={density}
      className={classes(s.field, density && s.compact, className)}
      {...props}
    />
  );
}
