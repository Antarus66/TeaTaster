import { IconButton } from '@/design-system/elements/actions/IconButton';

import s from '@/design-system/styles/reviewControls.module.css';

export function ArchiveButton({
  label,
  open,
  onOpen,
}: {
  label: string;
  open: boolean;
  onOpen: () => void;
}) {
  return (
    <IconButton
      glyph="Trash2"
      className={s.bin}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={onOpen}
    />
  );
}
