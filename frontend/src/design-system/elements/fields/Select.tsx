import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function Select({ density, className, ...props }: C.SelectProps) {
  return (
    <select
      data-density={density}
      className={classes(s.field, density && s.compact, className)}
      {...props}
    />
  );
}
