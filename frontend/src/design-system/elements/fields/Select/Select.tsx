import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Select({ density, className, ...props }: C.SelectProps) {
  return (
    <select
      data-density={density}
      className={classes(s.field, density && s.compact, className)}
      {...props}
    />
  );
}
