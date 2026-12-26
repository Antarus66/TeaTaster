import type { ReactNode } from 'react';

import { Button } from '@/design-system/elements/actions/Button';
import { classes } from '@/design-system/utils/classes';

import s from '@/design-system/styles/reviewControls.module.css';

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
    <Button
      className={classes(s.review, centered && s.centered)}
      aria-pressed={active}
      onClick={onSelect}
    >
      <span>{label}</span> {children}
    </Button>
  );
}
