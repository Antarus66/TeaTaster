import { IconButton } from '@/design-system/elements/actions/IconButton';

export function RestoreButton({
  label,
  disabled,
  onRestore,
}: {
  label: string;
  disabled?: boolean;
  onRestore: () => void;
}) {
  const restoreItem = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Keep keyboard focus in the drawer when the restored row disappears.
    event.currentTarget.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true });
    onRestore();
  };

  return (
    <IconButton
      glyph="ArchiveRestore"
      aria-label={label}
      disabled={disabled}
      onClick={restoreItem}
    />
  );
}
