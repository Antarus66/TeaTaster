import { api } from '@/shared/http';
import type { Kind } from '@/shared/types/tea';

import type { TimelineData } from '@/features/history/types/history.types';
import type { Filters } from '@/features/history/models/historyFilters';

export function loadHistory(query: Filters, page: number) {
  const params = new URLSearchParams({
    ...query,
    page: String(page),
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });

  return Promise.all([api<TimelineData>('tastings/?' + params), api<Kind[]>('tea-types/')]);
}
