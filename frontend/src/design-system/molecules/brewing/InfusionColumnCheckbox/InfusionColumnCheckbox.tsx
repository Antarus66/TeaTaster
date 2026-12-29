import type { KeyboardEvent } from 'react';

import { Checkbox } from '@/design-system/elements/fields/Checkbox';
import { classes } from '@/design-system/utils/classes';
import styles from '@/design-system/styles/components.module.css';

export type InfusionColumnCheckboxProps = {
  number: number;
  state: 'none' | 'mixed' | 'all';
  label: string;
  onChange: (number: number, checked: boolean) => void;
};

export function InfusionColumnCheckbox({
  number,
  state,
  label,
  onChange,
}: InfusionColumnCheckboxProps) {
  function syncMixedState(input: HTMLInputElement | null) {
    if (input) input.indeterminate = state === 'mixed';
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return;

    event.preventDefault();

    if (!event.repeat) event.currentTarget.click();
  }

  const toggle = () => onChange(number, state !== 'all');

  return (
    <label className={classes(styles.checkboxCell, styles.columnCheckbox)} title={label}>
      {number}
      <Checkbox
        ref={syncMixedState}
        aria-label={label}
        checked={state === 'all'}
        onChange={toggle}
        onKeyDown={handleKeyDown}
      />
    </label>
  );
}
