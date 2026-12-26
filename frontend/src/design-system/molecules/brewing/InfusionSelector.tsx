import { Button } from '@/design-system/elements/actions/Button';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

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
