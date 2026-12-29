import type { KeyboardEvent, MouseEvent } from 'react';
import { Button, Icon } from '@/design-system';
import { usePointerDrag } from '@/design-system/molecules/records/ReorderHandle/usePointerDrag';
import s from '@/design-system/molecules/records/ReorderHandle/ReorderHandle.module.css';

type Props = {
  id: string;
  ids: readonly string[];
  label: string;
  hint: string;
  rank?: number;
  locked?: boolean;
  selected?: string;
  onSelect: (id?: string) => void;
  onMove: (id: string, order: readonly string[]) => void;
};

// The destination is the final index, even when removing an earlier item.
export function insertAt(ids: readonly string[], from: string, to: string) {
  const start = ids.indexOf(from);
  const end = ids.indexOf(to);

  if (start < 0 || end < 0 || start === end) return ids;

  const next = [...ids];
  next.splice(start, 1);
  next.splice(end, 0, from);
  return next;
}

export function ReorderHandle({
  id,
  ids,
  label,
  hint,
  rank,
  locked,
  selected,
  onSelect,
  onMove,
}: Props) {
  const disabled = !!locked || ids.length < 2;
  const cancel = () => onSelect();
  function move(from: string, to: string) {
    cancel();
    const next = insertAt(ids, from, to);

    if (!disabled && next !== ids) onMove(from, next);
  }
  const drop = (to: string) => move(id, to);
  const drag = usePointerDrag(disabled, drop, cancel);

  function click(event: MouseEvent) {
    if (disabled || (event.detail && drag.suppressClick())) return;

    if (selected) move(selected, id);
    else onSelect(id);
  }

  function keyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') cancel();

    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;

    event.preventDefault();
    const target = ids[ids.indexOf(id) + (event.key === 'ArrowUp' ? -1 : 1)];

    if (!disabled && target) drop(target);
  }

  return (
    <Button
      id={'move-' + id}
      variant="icon"
      className={s.handle}
      title={hint}
      aria-label={label}
      aria-pressed={selected === id}
      disabled={ids.length < 2}
      aria-disabled={disabled}
      onKeyDown={keyDown}
      onClick={click}
      {...drag.events}
    >
      <Icon glyph="GripVertical" />
      <span>{rank ?? '–'}</span>
    </Button>
  );
}
