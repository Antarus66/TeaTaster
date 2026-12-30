import { useId, useRef, type ReactNode } from 'react';

import { Heading } from '@/design-system/elements/content/Heading';
import { IconButton } from '@/design-system/elements/actions/IconButton';
import { Text } from '@/design-system/elements/content/Text';
import { Dialog } from '@/design-system/portals';

import styles from '@/design-system/molecules/feedback/PaperDialog/PaperDialog.module.css';

type PaperDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  decoration?: ReactNode;
  children: ReactNode;
} & ({ onClose: () => void; closeLabel: string } | { onClose?: never; closeLabel?: never });

export function PaperDialog({
  open,
  onClose,
  title,
  description,
  closeLabel,
  decoration,
  children,
}: PaperDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const closeButton = useRef<HTMLButtonElement>(null);

  function focusClose() {
    const button = closeButton.current;

    // Strict Mode can leave focus on the dialog after autoFocus. Respect any user movement.
    if (button && document.activeElement === button.closest('[role="dialog"]')) {
      button.focus();
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      maxWidth={false}
      slotProps={{ paper: { className: styles.paper }, transition: { onEntered: focusClose } }}
    >
      <div className={styles.content}>
        {onClose && (
          <IconButton
            ref={closeButton}
            className={styles.close}
            aria-label={closeLabel}
            autoFocus
            glyph="X"
            onClick={onClose}
          />
        )}
        <Heading id={titleId} size="page">
          {title}
        </Heading>
        {description && (
          <p id={descriptionId}>
            <Text tone="muted">{description}</Text>
          </p>
        )}
        {children}
      </div>
      {decoration && (
        <div className={styles.art} inert aria-hidden="true">
          {decoration}
        </div>
      )}
    </Dialog>
  );
}
