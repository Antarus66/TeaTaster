import React from 'react';

import { Tooltip } from '../../../overlays';
import type * as C from '../../../contracts';
import { Button } from '../Button/Button';
import { classes } from '../../../utils/classes';
import { Icon } from '../../content/Icon/Icon';

import s from '../../../styles/components.module.css';

export function IconButton({ glyph, compact, className, ...props }: C.IconButtonProps) {
  // Opening a drawer focuses Close before the user has asked for a hint.
  const [initialFocus, setInitialFocus] = React.useState(!!props.autoFocus);
  if (!glyph) return <Button {...props} className={className} variant="icon" />;
  const button = (
    <Button
      {...props}
      className={classes(s.glyph, compact && s.compact, className)}
      variant="icon"
      onBlur={(event) => {
        if (initialFocus) setInitialFocus(false);
        props.onBlur?.(event);
      }}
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
