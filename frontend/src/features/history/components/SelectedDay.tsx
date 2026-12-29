import { useTranslation } from 'react-i18next';

import { FilterChip } from '@/design-system';
import { tastingDate } from '@/shared/i18n/format';
import type { useCalendarHistory } from '@/features/history/hooks/useCalendarHistory';

import styles from '@/features/history/components/TastingCalendar/TastingCalendar.module.css';

type Calendar = ReturnType<typeof useCalendarHistory>['calendar'];

export function SelectedDay({ calendar, total }: { calendar: Calendar; total?: number }) {
  const { t, i18n } = useTranslation();
  const clear = () => calendar.pick();

  if (!calendar.selected) return null;

  const label = tastingDate(calendar.selected + 'T12:00', i18n.language);
  const day = t('calendar.day');
  return (
    <div className={styles.selection}>
      <FilterChip
        criterion={day}
        value={label}
        removeLabel={t('ui.remove', { label: day + ' · ' + label })}
        onRemove={clear}
      />
      <span role="status">{total !== undefined && t('calendar.sessions', { count: total })}</span>
    </div>
  );
}
