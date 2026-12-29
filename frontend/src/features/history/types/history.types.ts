import type { TrashDocument } from '@/features/history/types/controls';
import type {
  PurgeBodyV2,
  RestoreIdV2,
  TimelineQueryV2,
  TimelineResponseV2,
  TrashPageResponseV2,
  TrashQueryV2,
  TrashRowV2,
} from '@/features/history/types/resources';
import type { ProfileData } from '@/shared/types/profile';
import type { Wheel } from '@/shared/types/wheel';
import type { Summary } from '@/shared/types/tasting';

export type HistoryQuery = TimelineQueryV2;
export type HistoryResponse = TimelineResponseV2;
export type HistoryRow = HistoryResponse['results'][number];
export type TrashPageResponse = TrashPageResponseV2;
export type TrashRow = TrashRowV2;
export type TrashEntry = Readonly<Pick<TrashRow, 'id' | 'entry_version'>>;
export type TrashItem = Summary & TrashEntry & { readonly from?: TrashDocument };
export type TrashQuery = TrashQueryV2;
export type RestoreId = RestoreIdV2;
export type PurgeBody = PurgeBodyV2;

// Keep the presentation model shared with review and stories after filling optional fields.
export type TimelineData = Omit<HistoryResponse, 'results' | 'profile_faces'> & {
  results: (Summary &
    Pick<HistoryRow, 'choices'> & {
      profile: ProfileData;
      wheel: Pick<Wheel, 'id' | 'revision' | 'edition'>;
    })[];
};
