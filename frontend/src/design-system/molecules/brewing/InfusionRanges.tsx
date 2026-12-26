import { useId } from 'react';

import { Button } from '@/design-system/elements/actions/Button';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';

export function InfusionRanges({
  start,
  onChange,
  occupied,
  label,
  occupiedLabel,
}: C.InfusionRangesProps) {
  const description = useId();

  return (
    <div role="group" aria-label={label} className={s.ranges}>
      <span hidden id={description}>
        {occupiedLabel}
      </span>
      {[0, 5, 10, 15].map((offset, index) => (
        <Button
          variant="icon"
          key={offset}
          aria-pressed={offset === start}
          aria-describedby={occupied[index] ? description : undefined}
          onClick={() => onChange(offset)}
        >
          {offset + 1}–{offset + 5}
        </Button>
      ))}
    </div>
  );
}
