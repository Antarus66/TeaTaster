import { api, readList, sendRequest } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type { Summary } from '@/shared/types/tasting';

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

function timelineParams(filters: Filters, page: number) {
  const query: HistoryQuery = {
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
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }

  return params;
}

export async function loadHistory(filters: Filters, page: number) {
  const [history, types] = await Promise.all([
    readTimeline(timelineParams(filters, page)),
    readTeaTypes(),
  ]);
  const timeline: TimelineData = {
    ...history,
    results: history.results.map((row) => ({ ...summary(row), choices: row.choices })),
  };
  return [timeline, types] as const;
}

export async function loadTrash(current: () => boolean): Promise<TrashItem[]> {
  const rows = await readList<TrashRow>(readTrashPage, 'trash/', current);
  return rows.map((row) => ({ ...summary(row), ...trashEntry(row) }));
}

export function restoreTasting(id: RestoreId): Promise<void> {
  return sendRequest('tastings/' + id + '/restore/', undefined, 'POST');
}
