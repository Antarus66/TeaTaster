import type * as C from '../../../contracts';
import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Textarea({ density, className, ...props }: C.TextareaProps) {
  return (
    <textarea
      data-density={density}
      className={classes(s.field, density && s.compact, className)}
      {...props}
    />
  );
}
