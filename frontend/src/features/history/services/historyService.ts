import { observedTag, traverse } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type { Summary } from '@/shared/types/tasting';

import {
  followTimeline,
  followTrash,
  followTypes,
  restoreRow,
} from '@/features/history/services/controls';
import { prepareTimeline } from '@/features/history/models/profiles';
import type {
  Continuation,
  TrashDocument,
  TeaTypesDocument,
  TimelineDocument,
} from '@/features/history/types/controls';
import type { Filters } from '@/features/history/models/historyFilters';
import { trashEntry } from '@/features/history/models/trash';
import type {
  HistoryQuery,
  RestoreId,
  TimelineData,
  TrashItem,
  TrashRow,
} from '@/features/history/types/history.types';

function summary(row: TrashRow): Summary {
  return { ...row, tea: teaDetails(row.tea), rating: row.rating ?? null };
}

export function timelineQuery(
  filters: Filters,
  page: number,
  zone = Intl.DateTimeFormat().resolvedOptions().timeZone,
): HistoryQuery {
  return {
    name: filters.name,
    producer: filters.producer,
    type: filters.type === undefined ? undefined : Number(filters.type),
    aroma: filters.aroma,
    start: filters.start,
    end: filters.end,
    rating: filters.rating === undefined ? undefined : Number(filters.rating),
    page,
    zone,
  };
}

export async function loadHistory(
  filters: Filters,
  page: number,
  turn?: Continuation,
): Promise<readonly [TimelineData, TeaTypesDocument['data'], TimelineDocument]> {
  const [source, types] = await Promise.all([
    followTimeline(timelineQuery(filters, page), turn),
    followTypes(),
  ]);
  return [prepareTimeline(source.data), types.data, source];
}

export async function loadTrash(current: () => boolean): Promise<TrashItem[]> {
  const entries = await traverse<TrashDocument>(followTrash, current);
  const target = entries[0]?.from._actions.purge?.href;

  return entries.map(({ row, from }) => {
    if (!target || from._actions.purge?.href !== target) throw Error('Inconsistent purge target');

    return { ...summary(row), ...trashEntry(row), from };
  });
}

export async function restoreTasting(id: RestoreId, from?: TrashDocument): Promise<void> {
  if (!from) throw Error('Missing restore control');

  const restored = await restoreRow(from, id);
  observedTag(restored);

  if (restored.data.state !== 'active') throw Error('Unexpected restore state');
}
