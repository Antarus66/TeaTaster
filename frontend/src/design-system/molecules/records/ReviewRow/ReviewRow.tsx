import type { ReactNode } from 'react';

import { Button } from '../../../elements/actions/Button/Button';
import { classes } from '../../../utils/classes';

import s from '../../../styles/reviewControls.module.css';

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
