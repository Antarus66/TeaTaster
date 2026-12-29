import type { Filters } from '@/features/history/models/historyFilters';
import type { HistoryRow } from '@/features/history/types/history.types';

export type ActivityEntry = Readonly<{
  id: HistoryRow['id'];
  name: HistoryRow['tea']['name'];
  startedAt: HistoryRow['started_at'];
}>;

export function localDate(zone: string) {
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return (instant: Date) => formatter.format(instant);
}

export function monthBounds(month: string, filters: Filters) {
  const [year, number] = month.split('-').map(Number);
  const last = new Date(Date.UTC(year, number, 0)).toISOString().slice(0, 10);
  const first = month + '-01';
  const start = filters.start && filters.start > first ? filters.start : first;
  const end = filters.end && filters.end < last ? filters.end : last;
  return end < start ? undefined : { ...filters, start, end };
}

export function dayFilters(query: Filters, date?: string): Filters {
  return date ? { ...query, start: date, end: date } : query;
}

export function groupActivity(entries: readonly ActivityEntry[], zone: string) {
  const date = localDate(zone);
  const days = new Map<string, ActivityEntry[]>();

  for (const entry of entries) {
    const key = date(new Date(entry.startedAt));
    const previous = days.get(key);

    if (previous) previous.push(entry);
    else days.set(key, [entry]);
  }

  return days;
}
