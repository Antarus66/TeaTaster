import type { MouseEvent } from 'react';
import { Button } from '@/design-system/elements/actions/Button';
import { classes } from '@/design-system/utils/classes';
import type * as C from '@/design-system/contracts';

import s from '@/design-system/styles/components.module.css';
import scroll from '@/design-system/styles/scroll.module.css';

export function InfusionGroup({
  variant,
  heading,
  current,
  selection,
  children,
  className,
}: C.InfusionGroupProps) {
  const selectable = selection && !current;

  function select(event: MouseEvent<HTMLButtonElement>) {
    // The background button disappears when its group becomes current.
    if (event.detail === 0) event.currentTarget.parentElement?.focus({ preventScroll: true });

    selection?.onSelect();
  }

  return (
    <section
      className={classes(
        s.group,
        variant === 'ruled' && scroll.ruled,
        selectable && s.selectable,
        className,
      )}
      aria-current={current}
      tabIndex={selection ? -1 : undefined}
    >
      {variant === 'ruled' && typeof heading === 'string' ? <div>{heading}</div> : heading}
      {children}
      {selectable && (
        <Button
          variant="icon"
          className={s.groupAction}
          aria-label={selection.label}
          onClick={select}
        />
      )}
    </section>
  );
}
