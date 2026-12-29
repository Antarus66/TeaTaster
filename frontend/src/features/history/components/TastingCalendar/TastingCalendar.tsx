import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ActivityCalendar, Button, Heading } from '@/design-system';
import { languageFor } from '@/shared/i18n/format';
import { groupActivity, type ActivityEntry } from '@/features/history/models/activity';
import type { useCalendarHistory } from '@/features/history/hooks/useCalendarHistory';

import styles from '@/features/history/components/TastingCalendar/TastingCalendar.module.css';

type Calendar = ReturnType<typeof useCalendarHistory>['calendar'];

function Preview({
  title,
  entries,
  zone,
}: {
  title: string;
  entries: readonly ActivityEntry[];
  zone: string;
}) {
  const { t, i18n } = useTranslation();
  const time = new Intl.DateTimeFormat(languageFor(i18n.language).locale, {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const rows = entries.slice(0, 4).map((entry) => (
    <li key={entry.id}>
      <time dateTime={entry.startedAt}>{time.format(new Date(entry.startedAt))}</time>
      <span>{entry.name}</span>
    </li>
  ));
  return (
    <div className={styles.preview}>
      <Heading level={3} size="panel">
        {title}
      </Heading>
      <ul>{rows}</ul>
      {entries.length > rows.length && (
        <div>{t('calendar.more', { count: entries.length - rows.length })}</div>
      )}
    </div>
  );
}

function MonthSummary({ activity, days }: { activity: Calendar['activity']; days: number }) {
  const { t } = useTranslation();

  if (activity.state === 'loading') return <>{t('ui.loading')}</>;

  if (activity.state === 'error') {
    return (
      <>
        {t('ui.fetchError')}{' '}
        <Button variant="quiet" onClick={activity.retry}>
          {t('ui.retry')}
        </Button>
      </>
    );
  }

  return (
    <>
      {t('calendar.sessions', { count: activity.entries.length })} ·{' '}
      {t('calendar.days', { count: days })}
    </>
  );
}

export function TastingCalendar({ calendar }: { calendar: Calendar }) {
  const { t, i18n } = useTranslation();
  const { locale } = languageFor(i18n.language);
  const { today, zone, month, selected, activity, pick, changeMonth } = calendar;

  if (!today) return null;

  const groups = groupActivity(activity.state === 'ready' ? activity.entries : [], zone);
  const days = new Map<string, { count: number; label: string; preview: ReactNode }>();

  for (const [date, entries] of groups) {
    const title = new Date(date + 'T12:00').toLocaleDateString(locale, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
    const count = entries.length;
    days.set(date, {
      count,
      label: title + ', ' + t('calendar.sessions', { count }),
      preview: <Preview title={title} entries={entries} zone={zone} />,
    });
  }

  const labels = {
    name: t('calendar.name'),
    previous: t('calendar.previous'),
    next: t('calendar.next'),
    reset: t('calendar.reset'),
  };
  return (
    <div className={styles.sticky}>
      <ActivityCalendar
        labels={labels}
        today={today}
        month={month}
        locale={locale}
        selected={selected}
        days={days}
        onMonth={changeMonth}
        onPick={pick}
        summary={<MonthSummary activity={activity} days={groups.size} />}
      />
    </div>
  );
}
