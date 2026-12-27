import { api, observedTag, readList, sendRequest, traverse, usingControls } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type { Summary } from '@/shared/types/tasting';

import {
  followTimeline,
  followTrash,
  followTypes,
  restoreRow,
} from '@/features/history/services/controls';
import type { Continuation, TrashDocument } from '@/features/history/types/controls';
import type { Filters } from '@/features/history/models/historyFilters';
import { trashEntry } from '@/features/history/models/trash';
import type {
  HistoryQuery,
  HistoryResponse,
  HistoryRow,
  RestoreId,
  TeaTypesResponse,
  TimelineData,
  TrashItem,
  TrashPageResponse,
  TrashRow,
} from '@/features/history/types/history.types';

function readTimeline(params: URLSearchParams): Promise<HistoryResponse> {
  return api<HistoryResponse>('tastings/?' + params);
}

function readTeaTypes(): Promise<TeaTypesResponse> {
  return api<TeaTypesResponse>('tea-types/');
}

function readTrashPage(path: string): Promise<TrashPageResponse> {
  return api<TrashPageResponse>(path);
}

function summary(row: HistoryRow | TrashRow): Summary {
  return { ...row, tea: teaDetails(row.tea), rating: row.rating ?? null };
}

function timelineQuery(filters: Filters, page: number): HistoryQuery {
  return {
    name: filters.name,
    producer: filters.producer,
    type: filters.type === undefined ? undefined : Number(filters.type),
    aroma: filters.aroma,
    start: filters.start,
    end: filters.end,
    rating: filters.rating === undefined ? undefined : Number(filters.rating),
    page,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

function timelineParams(query: HistoryQuery) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }

  return params;
}

async function readHistory(query: HistoryQuery, turn?: Continuation) {
  if (usingControls()) {
    const [page, kinds] = await Promise.all([followTimeline(query, turn), followTypes()]);
    return [page.data, kinds.data, page] as const;
  }

  return Promise.all([readTimeline(timelineParams(query)), readTeaTypes()]);
}

export async function loadHistory(filters: Filters, page: number, turn?: Continuation) {
  const [history, types, source] = await readHistory(timelineQuery(filters, page), turn);
  const timeline: TimelineData = {
    ...history,
    results: history.results.map((row) => ({ ...summary(row), choices: row.choices })),
  };
  return [timeline, types, source] as const;
}

export async function loadTrash(current: () => boolean): Promise<TrashItem[]> {
  if (usingControls()) {
    const entries = await traverse<TrashDocument>(followTrash, current);
    const target = entries[0]?.from._actions.purge?.href;

    return entries.map(({ row, from }) => {
      if (!target || from._actions.purge?.href !== target) throw Error('Inconsistent purge target');

      return { ...summary(row), ...trashEntry(row), from };
    });
  }

  const rows = await readList<TrashRow>(readTrashPage, 'trash/', current);
  return rows.map((row) => ({ ...summary(row), ...trashEntry(row) }));
}

export async function restoreTasting(id: RestoreId, from?: TrashDocument): Promise<void> {
  if (usingControls()) {
    if (!from) throw Error('Missing restore control');

    const restored = await restoreRow(from, id);
    observedTag(restored);

    if (restored.data.state !== 'active') throw Error('Unexpected restore state');

    return;
  }

  return sendRequest('tastings/' + id + '/restore/', undefined, 'POST');
}
