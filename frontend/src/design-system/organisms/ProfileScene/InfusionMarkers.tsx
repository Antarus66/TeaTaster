import { useTranslation } from 'react-i18next';

import type { Plane } from '@/shared/models/profile';
import type { Selection } from '@/shared/types/profile';

import { Button, ProfileNumber } from '@/design-system';
import { matches } from '@/design-system/profile/projection/projection';
import type { Level } from '@/design-system/profile/projection/annotations';

import column from '@/design-system/organisms/ProfileScene/PlanInfusions/PlanInfusions.module.css';

import s from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';

type MarkerProps = {
  slots: readonly Level[];
  group?: number;
  selection: Selection;
  planes: readonly Plane[];
  onSelect: (number: number) => void;
  onAll?: () => void;
};

export function InfusionMarkers({ slots, group, selection, planes, onSelect, onAll }: MarkerProps) {
  const { t } = useTranslation();

  const first = slots.reduce((top, slot) => (slot.y < top.y ? slot : top), slots[0]);

  const markers = slots.map(({ number, x, y, size }) => {
    const highlighted =
      'id' in selection &&
      planes.some((p) => p.number === number && p.points.some((m) => matches(selection, m)));

    const selectGroup = () => onSelect(number);

    return (
      <ProfileNumber
        key={number}
        variant="level"
        number={number}
        className={s.level}
        data-level={number}
        label={t('ui.infusion', { number })}
        active={group === number}
        highlighted={highlighted}
        style={{ left: x, top: y, width: size, height: size }}
        onClick={selectGroup}
      />
    );
  });

  return (
    <div role="group" aria-label={t('profile.levels')}>
      {first && onAll && (
        <Button
          className={`${column.all} ${s.allLevel}`}
          style={{ left: first.x, top: first.y - first.size / 2 }}
          onClick={onAll}
          disabled={selection.kind === 'all'}
        >
          {t('profile.all')}
        </Button>
      )}
      {markers}
    </div>
  );
}
