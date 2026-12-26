import { Button } from '@/design-system/elements/actions/Button';
import { classes } from '@/design-system/utils/classes';
import type { SelectionAction } from '@/design-system/utils/selectionAction';

import s from '@/design-system/styles/profileControls.module.css';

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
