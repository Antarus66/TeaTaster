import { Button } from '../../../elements/actions/Button/Button';
import type * as C from '../../../contracts';

import s from '../../../styles/components.module.css';

export function InfusionSelector({ numbers, label, current, onChange }: C.InfusionSelectorProps) {
  return (
    <div role="group" aria-label={label} className={s.row}>
      {numbers.map((n) => (
        <Button key={n} aria-pressed={n === current} onClick={() => onChange(n)}>
          {n}
        </Button>
      ))}
    </div>
  );
}
