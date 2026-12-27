import type { paths } from '@/shared/types/schema';

type Timeline = paths['/api/v2/tastings/']['get'];
type Types = paths['/api/v2/tea-types/']['get'];
type Trash = paths['/api/v2/trash/']['get'];
type Restore = paths['/api/v2/tastings/{id}/state/']['patch'];

export type TimelineDocument =
  Timeline['responses'][200]['content']['application/vnd.tea-taster+json'];
export type TeaTypesDocument =
  Types['responses'][200]['content']['application/vnd.tea-taster+json'];
export type TrashDocument = Trash['responses'][200]['content']['application/vnd.tea-taster+json'];
export type RestoreDocument =
  Restore['responses'][200]['content']['application/vnd.tea-taster+json'];

export type Continuation = { from: TimelineDocument; relation: 'next' | 'prev' };
