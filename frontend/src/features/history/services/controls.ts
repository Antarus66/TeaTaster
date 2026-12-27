import { command, navigate } from '@/shared/http';
import type {
  Continuation,
  RestoreDocument,
  TeaTypesDocument,
  TimelineDocument,
  TrashDocument,
} from '@/features/history/types/controls';
import type { PurgeBodyV2, RestoreIdV2, TimelineQueryV2 } from '@/features/history/types/resources';

export function followTimeline(
  query: TimelineQueryV2,
  turn?: Continuation,
): Promise<TimelineDocument> {
  if (!turn && query.page !== 1) throw Error('Missing timeline continuation');

  return navigate<TimelineDocument>('v2_timeline', turn ?? { relation: 'timeline', query });
}

export function followTypes(): Promise<TeaTypesDocument> {
  return navigate<TeaTypesDocument>('v2_tea_types', { relation: 'tea-types' });
}

export function followTrash(from?: TrashDocument): Promise<TrashDocument> {
  return navigate<TrashDocument>(
    'v2_trash',
    from ? { relation: 'next', from } : { relation: 'trash' },
  );
}

export function restoreRow(from: TrashDocument, id: RestoreIdV2): Promise<RestoreDocument> {
  return navigate<RestoreDocument>('v2_set_state', { relation: 'restore', from, id });
}

export function purgeBatch(from: TrashDocument, body: PurgeBodyV2): Promise<void> {
  return command('v2_purge', { relation: 'purge', from, body });
}
