import type * as C from '@/design-system/contracts';
import { RemovableChip } from '@/design-system/molecules/selections/RemovableChip';

export function FilterChip({
  criterion,
  value,
  removeLabel,
  onRemove,
  className,
}: C.FilterChipProps) {
  return (
    <RemovableChip
      variant="filter"
      className={className}
      label={criterion + ' · ' + value}
      removeLabel={removeLabel}
      onRemove={() => onRemove(criterion)}
    />
  );
}
