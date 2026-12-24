import { IconButton } from '../../../elements/actions/IconButton/IconButton';

export function RestoreButton({
  label,
  disabled,
  onRestore,
}: {
  label: string;
  disabled?: boolean;
  onRestore: () => void;
}) {
  return (
    <IconButton
      glyph="ArchiveRestore"
      aria-label={label}
      disabled={disabled}
      onClick={(event) => {
        // Keep keyboard focus in the drawer when the restored row disappears.
        event.currentTarget.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true });
        onRestore();
      }}
    />
  );
}
