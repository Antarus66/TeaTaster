import { useState } from 'react';

import { isInfusionNumber, maxInfusions } from '@/domain/tasting';

import { IconButton } from '../../../elements/actions/IconButton/IconButton';
import { Input } from '../../../elements/fields/Input/Input';
import type * as C from '../../../contracts';

import s from '../../../styles/components.module.css';

export function NumberStepper(props: C.NumberStepperProps) {
  const { value, label, previousLabel, nextLabel, onChange } = props;
  const [raw, setRaw] = useState<string>();

  function commit() {
    const next = Number(raw);
    if (isInfusionNumber(next) && next !== value) onChange(next);
    setRaw(undefined);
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
        onChange={(e) => setRaw(e.target.value)}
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
