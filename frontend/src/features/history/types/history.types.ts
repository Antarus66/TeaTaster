import type { TrashDocument } from '@/features/history/types/controls';
import type { paths } from '@/shared/types/schema';
import type { Summary } from '@/shared/types/tasting';

type TimelineRead = paths['/api/v1/tastings/']['get'];
type Types = paths['/api/v1/tea-types/']['get'];
type Trash = paths['/api/v1/trash/']['get'];
type Restore = paths['/api/v1/tastings/{id}/restore/']['post'];
type Purge = paths['/api/v1/trash/empty/']['post'];

export type HistoryQuery = NonNullable<TimelineRead['parameters']['query']>;
export type HistoryResponse = TimelineRead['responses'][200]['content']['application/json'];
export type HistoryRow = HistoryResponse['results'][number];
export type TeaTypesResponse = Types['responses'][200]['content']['application/json'];

export type TrashPageResponse = Trash['responses'][200]['content']['application/json'];
export type TrashRow = TrashPageResponse['results'][number];
export type TrashEntry = Readonly<Pick<TrashRow, 'id' | 'entry_version'>>;
export type TrashItem = Summary & TrashEntry & { readonly from?: TrashDocument };
export type TrashQuery = NonNullable<Trash['parameters']['query']>;
export type RestoreId = Restore['parameters']['path']['id'];
export type PurgeBody = Purge['requestBody']['content']['application/json'];

// Keep the presentation model shared with review and stories after filling optional fields.
export type TimelineData = Omit<HistoryResponse, 'results'> & {
  results: (Summary & Pick<HistoryRow, 'choices'>)[];
};
