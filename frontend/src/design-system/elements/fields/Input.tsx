import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Input({ density, className, ...props }: C.InputProps) {
  return (
    <input
      data-density={density}
      className={classes(s.field, density && s.compact, className)}
      {...props}
    />
  );
}
