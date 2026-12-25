import { useId, type ReactNode } from 'react';

import { Heading } from '../../../elements/content/Heading/Heading';
import { IconButton } from '../../../elements/actions/IconButton/IconButton';
import { Text } from '../../../elements/content/Text/Text';
import { Dialog } from '../../../portals';

import styles from './PaperDialog.module.css';

export function PaperDialog({
  open,
  onClose,
  title,
  description,
  closeLabel,
  decoration,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  closeLabel: string;
  decoration?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      maxWidth={false}
      slotProps={{ paper: { className: styles.paper } }}
    >
      <div className={styles.content}>
        <IconButton
          className={styles.close}
          aria-label={closeLabel}
          autoFocus
          glyph="X"
          onClick={onClose}
        />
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
