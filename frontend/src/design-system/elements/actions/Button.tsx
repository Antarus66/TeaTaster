import type * as C from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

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
