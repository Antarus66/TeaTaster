import type * as C from '../../../contracts';
import { RemovableChip } from '../RemovableChip/RemovableChip';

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
