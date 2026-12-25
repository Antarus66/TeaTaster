import { Checkbox } from '../../../elements/fields/Checkbox/Checkbox';
import type * as C from '../../../contracts';

import s from '../../../styles/components.module.css';

export function CheckboxCell(props: C.CheckboxProps) {
  return (
    <label className={s.checkboxCell}>
      <Checkbox {...props} />
    </label>
  );
}
