import type { TimelineQueryV2, TimelineResponseV2 } from '@/features/history/types/resources';
import { api, type ResponseObserver } from '@/shared/http';

// A caller can pass a structurally compatible object with extra private fields.
const timelineFilters = {
  aroma: true,
  end: true,
  name: true,
  page: true,
  producer: true,
  rating: true,
  start: true,
  type: true,
  zone: true,
} satisfies Record<keyof TimelineQueryV2, true>;

function timelinePath(query: TimelineQueryV2) {
  for (const value of [query.page, query.type, query.rating]) {
    if (value !== undefined && (!Number.isSafeInteger(value) || value < 1)) {
      throw Error('Invalid numeric timeline filter');
    }
  }

  if (query.rating !== undefined && query.rating > 5) throw Error('Invalid rating');

  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (!Object.hasOwn(timelineFilters, key)) throw Error('Unknown timeline filter');

    if (value !== undefined) params.set(key, String(value));
  }

  return params.size ? 'tastings/?' + params : 'tastings/';
}

export async function readTimelineV2(
  query: TimelineQueryV2 = {},
  onResponse?: ResponseObserver,
): Promise<TimelineResponseV2> {
  const timeline = await api<TimelineResponseV2>(timelinePath(query), undefined, 'GET', {
    version: 'v2',
    onResponse,
  });
  const ids = new Set<number>();

  for (const { id } of timeline.results) {
    if (!Number.isSafeInteger(id) || id < 1 || ids.has(id)) throw Error('Invalid tasting ID');

    ids.add(id);
  }

  return timeline;
}
