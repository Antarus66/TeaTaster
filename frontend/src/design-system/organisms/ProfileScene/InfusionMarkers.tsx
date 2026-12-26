import { useTranslation } from 'react-i18next';

import type { Plane } from '@/shared/models/profile';
import type { Selection } from '@/shared/types/profile';

import { ProfileNumber } from '@/design-system';
import { matches } from '@/design-system/profile/projection/projection';
import type { Level } from '@/design-system/profile/projection/annotations';

import s from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';

type MarkerProps = {
  slots: readonly Level[];
  group?: number;
  selection: Selection;
  planes: readonly Plane[];
  onSelect: (number: number) => void;
};

export function InfusionMarkers({ slots, group, selection, planes, onSelect }: MarkerProps) {
  const { t } = useTranslation();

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
      {markers}
    </div>
  );
}
