import type * as C from '../../../contracts';
import { classes } from '../../../utils/classes';

import s from '../../../styles/components.module.css';

export function Button({
  variant = 'secondary',
  type = 'button',
  className,
  busy,
  disabled,
  ...props
}: C.ButtonProps) {
  return (
    <button
      type={type}
      className={classes(s.button, s[variant], className)}
      disabled={busy || disabled}
      aria-busy={busy}
      {...props}
    />
  );
}
