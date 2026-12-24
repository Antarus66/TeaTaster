import type * as C from '../../../contracts';
import s from '../../../styles/components.module.css';
import { classes } from '../../../utils/classes';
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
