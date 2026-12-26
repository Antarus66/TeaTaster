import { useState } from 'react';

import { isInfusionNumber } from '@/shared/models/tasting';
import { maxInfusions } from '@/shared/constants/tasting';

import { IconButton } from '@/design-system/elements/actions/IconButton';
import { Input } from '@/design-system/elements/fields/Input';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function NumberStepper(props: C.NumberStepperProps) {
  const { value, label, previousLabel, nextLabel, onChange } = props;
  const [raw, setRaw] = useState<string>();

  function commit() {
    const next = Number(raw);

    if (isInfusionNumber(next) && next !== value) onChange(next);

    setRaw(undefined);
  }

  const decrease = () => onChange(value - 1);

  const updateInput = (e: React.ChangeEvent<HTMLInputElement>) => setRaw(e.target.value);

  const selectInput = (e: React.FocusEvent<HTMLInputElement>) => e.target.select();

  const commitOnEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const increase = () => onChange(value + 1);

  return (
    <span className={s.stepper}>
      <IconButton aria-label={previousLabel} disabled={value <= 1} onClick={decrease}>
        −
      </IconButton>
      <Input
        type="number"
        aria-label={label}
        min={1}
        max={maxInfusions}
        step={1}
        value={raw ?? value}
        onChange={updateInput}
        onBlur={commit}
        onFocus={selectInput}
        onKeyDown={commitOnEnter}
      />
      <IconButton aria-label={nextLabel} disabled={value >= maxInfusions} onClick={increase}>
        +
      </IconButton>
    </span>
  );
}
