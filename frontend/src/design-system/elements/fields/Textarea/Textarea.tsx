import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
export function Textarea({ density, className, ...props }: C.TextareaProps) {
  return (
    <textarea
      data-density={density}
      className={classes(s.field, density && s.compact, className)}
      {...props}
    />
  );
}
