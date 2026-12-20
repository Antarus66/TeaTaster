import { useState } from 'react';
import { validNumber } from '../models/drafts';

export default function Counter({ value, set }: { value: number; set: (n: number) => void }) {
  const [input, type] = useState<string>();
  function commit() {
    if (input && validNumber(Number(input))) set(Number(input));
    type(undefined);
  }
  return (
    <span>
      <button aria-label="Previous infusion" disabled={value === 1} onClick={() => set(value - 1)}>
        −
      </button>
      <input
        aria-label="Infusion number"
        type="number"
        min={1}
        max={20}
        step={1}
        value={input ?? value}
        onChange={(e) => type(e.target.value)}
        onBlur={commit}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
      />
      <button aria-label="Next infusion" disabled={value === 20} onClick={() => set(value + 1)}>
        +
      </button>
    </span>
  );
}
