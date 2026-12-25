import { classes } from '../../../utils/classes';
import type * as C from '../../../contracts';

import s from '../../../styles/components.module.css';
import scroll from '../../../styles/scroll.module.css';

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
