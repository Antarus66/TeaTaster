import { localDate, monthBounds, type ActivityEntry } from '@/features/history/models/activity';
import type { Filters } from '@/features/history/models/historyFilters';
import { followTimeline } from '@/features/history/services/controls';
import { timelineQuery } from '@/features/history/services/historyService';
import type { Continuation, TimelineDocument } from '@/features/history/types/controls';

export async function loadMonth(
  month: string,
  filters: Filters,
  zone: string,
  current: () => boolean,
): Promise<readonly ActivityEntry[]> {
  const range = monthBounds(month, filters);

  if (!range) return [];

  const query = timelineQuery(range, 1, zone);
  const date = localDate(zone);
  const ids = new Set<number>();
  const links = new Set<string>();
  const entries: ActivityEntry[] = [];
  let total: number | undefined;
  let turn: Continuation | undefined;

  while (current()) {
    const page: TimelineDocument = await followTimeline(query, turn);

    if (!current()) break;

    const { results } = page.data;
    total ??= page.data.total;

    if (!Number.isSafeInteger(total) || page.data.total !== total || results.length > 20) {
      throw Error('Invalid timeline page');
    }

    appendEntries(results, range, date, ids, entries);

    const next = page._links.next?.href;

    if (!next && entries.length === total) return entries;

    const stalled = !next || !results.length || links.has(next) || next === page._links.self.href;

    if (stalled || entries.length >= total) {
      throw Error('Incomplete month');
    }

    links.add(next);
    turn = { relation: 'next', from: page };
  }

  throw Error('Obsolete month');
}

function appendEntries(
  rows: TimelineDocument['data']['results'],
  range: { start: string; end: string },
  date: (instant: Date) => string,
  ids: Set<number>,
  entries: ActivityEntry[],
) {
  for (const row of rows) {
    const day = date(new Date(row.started_at));

    if (
      !Number.isSafeInteger(row.id) ||
      row.id < 1 ||
      ids.has(row.id) ||
      day < range.start ||
      day > range.end
    ) {
      throw Error('Inconsistent month row');
    }

    ids.add(row.id);
    entries.push({ id: row.id, name: row.tea.name, startedAt: row.started_at });
  }
}
