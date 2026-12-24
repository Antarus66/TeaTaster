import { Button } from '../../../elements/actions/Button/Button';
import { classes } from '../../../utils/classes';
import s from '../../../styles/profileControls.module.css';
import { SelectionAction } from '../../../utils/selectionAction';
export function ProfileNumber({
  label,
  active,
  number,
  variant = 'column',
  highlighted,
  className,
  ...props
}: SelectionAction & {
  number: number;
  variant?: 'column' | 'level';
  highlighted?: boolean;
}) {
  return (
    <Button
      title={label}
      {...props}
      aria-label={label}
      aria-pressed={active}
      data-highlighted={highlighted}
      className={classes(s.action, s[variant], variant === 'column' && s.filled, className)}
    >
      <span>{number}</span>
    </Button>
  );
}
