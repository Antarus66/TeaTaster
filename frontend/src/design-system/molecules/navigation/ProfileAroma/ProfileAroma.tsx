import { Button } from '../../../elements/actions/Button/Button';
import { classes } from '../../../utils/classes';
import type { SelectionAction } from '../../../utils/selectionAction';

import s from '../../../styles/profileControls.module.css';

export function ProfileAroma({
  label,
  color,
  active,
  variant = 'row',
  muted,
  className,
  ...props
}: SelectionAction & {
  color: string;
  variant?: 'row' | 'cell';
  muted?: boolean;
}) {
  return (
    <Button
      title={label}
      {...props}
      aria-label={label}
      aria-pressed={active}
      className={classes(s.action, s[variant], variant === 'row' && s.filled, className)}
    >
      <span
        aria-hidden="true"
        className={s.dot}
        data-muted={muted}
        style={{ backgroundColor: color }}
      />
      {variant === 'row' && <span>{label}</span>}
    </Button>
  );
}
