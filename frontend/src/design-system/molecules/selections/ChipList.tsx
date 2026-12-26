import React, { type ComponentPropsWithRef as Props } from 'react';

import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/components.module.css';

export function ChipList({
  className,
  inline,
  onPointerDownCapture,
  onClickCapture,
  ...props
}: Props<'div'> & { inline?: boolean }) {
  const digit = React.useRef(false);
  const names = classes(s.row, s.chips, className);

  if (inline) return <span className={names} {...props} />;

  return (
    <div
      {...props}
      className={names}
      onPointerDownCapture={(e) => {
        // A touch on the marker can be retargeted to the nearest button.
        digit.current = !!document
          .elementFromPoint?.(e.clientX, e.clientY)
          ?.closest('[data-intensity]');
        onPointerDownCapture?.(e);
      }}
      onClickCapture={(e) => {
        if (digit.current && e.detail) e.stopPropagation();

        digit.current = false;
        onClickCapture?.(e);
      }}
    />
  );
}
