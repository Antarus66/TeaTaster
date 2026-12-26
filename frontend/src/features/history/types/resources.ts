import type { paths } from '@/shared/types/schema';

type Timeline = paths['/api/v2/tastings/']['get'];
type Trash = paths['/api/v2/trash/']['get'];
type Purge = paths['/api/v2/trash/purges/']['post'];
type State = paths['/api/v2/tastings/{id}/state/']['get'];
type Restore = paths['/api/v2/tastings/{id}/state/']['patch'];

export type TimelineQueryV2 = NonNullable<Timeline['parameters']['query']>;
export type TimelineResponseV2 = Timeline['responses'][200]['content']['application/json'];

export type TrashQueryV2 = NonNullable<Trash['parameters']['query']>;
export type TrashPageResponseV2 = Trash['responses'][200]['content']['application/json'];
export type TrashRowV2 = TrashPageResponseV2['results'][number];
export type TrashEntryV2 = Pick<TrashRowV2, 'id' | 'entry_version'>;
export type PurgeBodyV2 = Purge['requestBody']['content']['application/json'];

export type StateIdV2 = State['parameters']['path']['id'];
export type StateResponseV2 = State['responses'][200]['content']['application/json'];
export type RestoreIdV2 = Restore['parameters']['path']['id'];
export type RestoreTagV2 = Restore['parameters']['header']['If-Match'];
export type RestoreBodyV2 = Restore['requestBody']['content']['application/json'];
export type RestoreResponseV2 = Restore['responses'][200]['content']['application/json'];
