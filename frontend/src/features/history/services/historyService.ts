import { api } from '@/shared/http';
import type { TimelineData } from '../types/history.types';
import type { Filters } from '../models/historyFilters';
import type { Kind } from '@/domain/tea';

export function loadHistory(query: Filters, page: number) {
  const params = new URLSearchParams({
    ...query,
    page: String(page),
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  return Promise.all([api<TimelineData>('tastings/?' + params), api<Kind[]>('tea-types/')]);
}
