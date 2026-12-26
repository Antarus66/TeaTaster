import { Select } from '@/design-system/elements/fields/Select';
import { Text } from '@/design-system/elements/content/Text';

import s from '@/design-system/styles/profileControls.module.css';

export function TraceSelect({
  label,
  value,
  options,
  onChange,
  disabled,
  summary,
}: {
  label: string;
  value: string;
  options: readonly { id: string; label: string }[];
  onChange: (id: string) => void;
  disabled?: boolean;
  summary: string;
}) {
  return (
    <div className={s.trace}>
      <Select
        aria-label={label}
        title={options.find((item) => item.id === value)?.label ?? label}
        value={value}
        disabled={disabled || !options.length}
        onChange={(event) => {
          if (!event.currentTarget.disabled) onChange(event.target.value);
        }}
      >
        <option value="">{label}</option>
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </Select>
      <Text tone="caption" aria-live="polite">
        {summary}
      </Text>
    </div>
  );
}
