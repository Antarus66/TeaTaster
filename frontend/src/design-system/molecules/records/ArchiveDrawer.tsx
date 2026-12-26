import { useId, type ReactNode } from 'react';

import { Heading } from '@/design-system/elements/content/Heading';
import { IconButton } from '@/design-system/elements/actions/IconButton';
import { Drawer } from '@/design-system/overlays';

import s from '@/design-system/styles/reviewControls.module.css';

export function ArchiveDrawer({
  open,
  onClose,
  title,
  closeLabel,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const id = useId();

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          className: s.drawer,
          tabIndex: -1,
          role: 'dialog',
          'aria-labelledby': id,
          'aria-modal': true,
        },
        backdrop: { sx: { backgroundColor: 'var(--tt-color-scrim)' } },
      }}
    >
      <div className={s.line}>
        <Heading id={id}>{title}</Heading>
        <IconButton glyph="X" autoFocus aria-label={closeLabel} onClick={onClose} />
      </div>
      {children}
    </Drawer>
  );
}
