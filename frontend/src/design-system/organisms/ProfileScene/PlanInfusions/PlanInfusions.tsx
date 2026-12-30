import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, ProfileNumber } from '@/design-system';
import type { ProfileGroup, Selection } from '@/shared/types/profile';

import s from '@/design-system/organisms/ProfileScene/PlanInfusions/PlanInfusions.module.css';

type Props = {
  groups: readonly ProfileGroup[];
  selection: Selection;
  onSelect: (number: number) => void;
  onAll: () => void;
};

export function PlanInfusions({ groups, selection, onSelect, onAll }: Props) {
  const { t } = useTranslation();
  const column = useRef<HTMLDivElement>(null);
  const selectedNumber = 'number' in selection ? selection.number : undefined;

  useLayoutEffect(() => {
    const list = column.current;
    const active = list?.querySelector('[aria-pressed=true]');

    if (!list || !active) return;

    const bounds = list.getBoundingClientRect();
    const button = active.getBoundingClientRect();

    if (button.top < bounds.top) list.scrollTop += button.top - bounds.top;
    else if (button.bottom > bounds.bottom) list.scrollTop += button.bottom - bounds.bottom;
  }, [selectedNumber, groups]);

  const buttons = [...groups]
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
    .map(({ number, picks }) => {
      if (!number) return null;

      const choose = () => onSelect(number);

      return (
        <ProfileNumber
          key={number}
          variant="level"
          number={number}
          label={t('ui.infusion', { number })}
          active={selectedNumber === number}
          highlighted={'id' in selection && picks.includes(selection.id)}
          onClick={choose}
        />
      );
    });

  return (
    <div ref={column} className={s.column} role="group" aria-label={t('profile.levels')}>
      <Button className={s.all} onClick={onAll} disabled={selection.kind === 'all'}>
        {t('profile.all')}
      </Button>
      {buttons}
    </div>
  );
}
