import { classes } from '@/design-system/utils/classes';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';
import scroll from '@/design-system/styles/scroll.module.css';

export function InfusionGroup({
  variant,
  heading,
  current,
  children,
  className,
}: C.InfusionGroupProps) {
  return (
    <section
      className={classes(s.group, variant === 'ruled' && scroll.ruled, className)}
      aria-current={current}
    >
      {variant === 'ruled' && typeof heading === 'string' ? <div>{heading}</div> : heading}
      {children}
    </section>
  );
}
