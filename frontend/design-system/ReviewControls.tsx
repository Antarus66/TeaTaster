import { useId, type ReactNode } from 'react';
import { Button, Heading, Icon, IconButton, Text, classes } from './atoms';
import { Drawer } from './overlays';
import type { Measurement } from './contracts';
import s from './ReviewControls.module.css';

export function NavigationItem({ icon, label }: { icon: 'History' | 'Leaf'; label: string }) {
  return (
    <span className={s.nav}>
      <Icon glyph={icon} />
      {label}
    </span>
  );
}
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
        paper: { className: s.drawer, tabIndex: -1, role: 'dialog', 'aria-labelledby': id, 'aria-modal': true },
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
export function TeaRow({
  name,
  details,
  children,
}: {
  name: string;
  details: string;
  children?: ReactNode;
}) {
  return (
    <article className={classes(s.line, s.tea)}>
      <div>
        <strong>{name}</strong>
        <Text tone="muted">{details}</Text>
      </div>
      {children}
    </article>
  );
}
export function ReadingLine({ fields }: { fields: Measurement[] }) {
  if (!fields.length) return null;
  return (
    <Text tone="muted" className={s.readings}>
      {fields.map((f, index) => (
        <span key={f.key}>
          {index > 0 && ' · '}
          <span className={s.hidden}>{f.label} </span>
          {f.value} {f.unit}
        </span>
      ))}
    </Text>
  );
}
export function ReviewRow({
  label,
  active,
  centered,
  onSelect,
  children,
}: {
  label: string;
  active: boolean;
  centered?: boolean;
  onSelect: () => void;
  children?: ReactNode;
}) {
  return (
    <Button className={classes(s.review, centered && s.centered)} aria-pressed={active} onClick={onSelect}>
      <span>{label}</span> {children}
    </Button>
  );
}
