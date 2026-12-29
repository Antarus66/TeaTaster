import React from 'react';

import { Tooltip } from '@/design-system/overlays';
import type * as C from '@/design-system/contracts';
import { Button } from '@/design-system/elements/actions/Button';
import { classes } from '@/design-system/utils/classes';
import { Icon } from '@/design-system/elements/content/Icon';

import s from '@/design-system/styles/components.module.css';

export function IconButton({ glyph, compact, className, ...props }: C.IconButtonProps) {
  // Opening a drawer focuses Close before the user has asked for a hint.
  const [initialFocus, setInitialFocus] = React.useState(!!props.autoFocus);

  if (!glyph) return <Button {...props} className={className} variant="icon" />;

  const handleBlur = (event: React.FocusEvent<HTMLButtonElement>) => {
    // The modal may briefly restore focus to its trigger while opening.
    const dialog = event.currentTarget.closest('[role="dialog"]');

    if (initialFocus && (!dialog || dialog.contains(event.relatedTarget))) setInitialFocus(false);

    props.onBlur?.(event);
  };

  const button = (
    <Button
      {...props}
      className={classes(s.glyph, compact && s.compact, className)}
      variant="icon"
      onBlur={handleBlur}
    >
      <Icon glyph={glyph} />
    </Button>
  );

  return props.disabled || props.busy ? (
    button
  ) : (
    <Tooltip
      disableFocusListener={initialFocus}
      title={props['aria-label']}
      slotProps={{
        popper: {
          popperOptions: { strategy: 'fixed' },
          modifiers: [{ name: 'preventOverflow', options: { tether: false, padding: 8 } }],
        },
      }}
    >
      {button}
    </Tooltip>
  );
}
