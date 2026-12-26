import { Button } from '@/design-system/elements/actions/Button';

import s from '@/design-system/styles/profileControls.module.css';

export function AllControl({
  all,
  label,
  onAll,
  disabled,
}: {
  all: boolean;
  label: string;
  onAll: () => void;
  disabled?: boolean;
}) {
  return (
    <div className={s.selection}>
      <Button className={s.action} aria-pressed={all} disabled={disabled} onClick={onAll}>
        {label}
      </Button>
    </div>
  );
}
