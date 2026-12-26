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
  const selectedLabel = options.find((item) => item.id === value)?.label ?? label;

  const selectTrace = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (!event.currentTarget.disabled) onChange(event.target.value);
  };

  const choices = options.map((item) => (
    <option key={item.id} value={item.id}>
      {item.label}
    </option>
  ));

  return (
    <div className={s.trace}>
      <Select
        aria-label={label}
        title={selectedLabel}
        value={value}
        disabled={disabled || !options.length}
        onChange={selectTrace}
      >
        <option value="">{label}</option>
        {choices}
      </Select>
      <Text tone="caption" aria-live="polite">
        {summary}
      </Text>
    </div>
  );
}
