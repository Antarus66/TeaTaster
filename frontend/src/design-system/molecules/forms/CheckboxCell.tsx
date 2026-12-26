import { Checkbox } from '@/design-system/elements/fields/Checkbox';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function CheckboxCell(props: C.CheckboxProps) {
  return (
    <label className={s.checkboxCell}>
      <Checkbox {...props} />
    </label>
  );
}
