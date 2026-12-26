import { useTranslation } from 'react-i18next';

import { ProfileNumber } from '@/design-system';
import { matches } from '@/design-system/profile/projection/projection';
import type { useStage } from '@/design-system/organisms/ProfileScene/useStage';

import s from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';

type MarkerProps = Pick<ReturnType<typeof useStage>, 'slots' | 'group' | 'selection' | 'model'> & {
  onSelect: (number: number) => void;
};

export function InfusionMarkers({ slots, group, selection, model, onSelect }: MarkerProps) {
  const { t } = useTranslation();

  const markers = slots.map(({ number, x, y, size }) => {
    const highlighted =
      'id' in selection &&
      model.planes.some((p) => p.number === number && p.points.some((m) => matches(selection, m)));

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
