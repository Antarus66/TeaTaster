import { Button } from '@/design-system/elements/actions/Button';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function InfusionSelector({ numbers, label, current, onChange }: C.InfusionSelectorProps) {
  const buttons = numbers.map((n) => {
    const selectInfusion = () => onChange(n);

    return (
      <Button key={n} aria-pressed={n === current} onClick={selectInfusion}>
        {n}
      </Button>
    );
  });

  return (
    <div role="group" aria-label={label} className={s.row}>
      {buttons}
    </div>
  );
}
