import { isInfusionNumber, maxInfusions } from '@/domain/tasting';
import { useState } from 'react';
import { IconButton } from '../../../elements/actions/IconButton/IconButton';
import { Input } from '../../../elements/fields/Input/Input';
import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';

export function NumberStepper({
  value,
  label,
  previousLabel,
  nextLabel,
  onChange,
}: C.NumberStepperProps) {
  const [raw, set] = useState<string>();
  function commit() {
    const n = Number(raw);
    if (isInfusionNumber(n) && n !== value) onChange(n);
    set(undefined);
  }
  return (
    <span className={s.stepper}>
      <IconButton
        aria-label={previousLabel}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        −
      </IconButton>
      <Input
        type="number"
        aria-label={label}
        min={1}
        max={maxInfusions}
        step={1}
        value={raw ?? value}
        onChange={(e) => set(e.target.value)}
        onBlur={commit}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
      />
      <IconButton
        aria-label={nextLabel}
        disabled={value >= maxInfusions}
        onClick={() => onChange(value + 1)}
      >
        +
      </IconButton>
    </span>
  );
}
