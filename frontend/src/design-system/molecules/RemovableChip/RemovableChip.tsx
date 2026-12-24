import { Button } from '../../elements/Button/Button';
import { Icon } from '../../elements/Icon/Icon';
import { Chip } from '../../elements/Chip/Chip';
import s from '../../styles/components.module.css';

export function RemovableChip({
  variant,
  label,
  removeLabel,
  onRemove,
  color,
  className,
}: {
  variant: 'live' | 'filter';
  label: string;
  removeLabel: string;
  onRemove: () => void;
  color?: string;
  className?: string;
}) {
  return (
    <Button
      variant="icon"
      className={s.remove}
      aria-label={removeLabel}
      title={removeLabel}
      onClick={onRemove}
    >
      <Chip className={className} color={color} variant={variant}>
        <span>{label}</span>
        <Icon glyph="X" />
      </Chip>
    </Button>
  );
}
