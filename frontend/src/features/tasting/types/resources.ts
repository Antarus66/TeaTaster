import type { paths } from '@/shared/types/schema';

type List = paths['/api/v2/teas/']['get'];
type Types = paths['/api/v2/tea-types/']['get'];
type Session = paths['/api/v2/session/']['get'];
type Save = paths['/api/v2/tastings/']['post'];

export type SelectionQuery = Pick<NonNullable<List['parameters']['query']>, 'cursor'>;
export type TeaPageResponse = List['responses'][200]['content']['application/json'];
export type TeaOption = TeaPageResponse['results'][number];
export type TeaTypesResponse = Types['responses'][200]['content']['application/json'];
export type SessionResponse = Session['responses'][200]['content']['application/json'];
export type SaveBody = Save['requestBody']['content']['application/json'];
export type ReceiptResponse = Save['responses'][200 | 201]['content']['application/json'];

type Current = paths['/api/v2/wheels/current/']['get'];
type Pinned = paths['/api/v2/wheels/{id}/']['get'];
export type CurrentWheelV2Response = Current['responses'][200]['content']['application/json'];
export type PinnedWheelV2Response = Pinned['responses'][200]['content']['application/json'];
export type PinnedWheelV2Id = Pinned['parameters']['path']['id'];
export type CurrentWheelEnvelope =
  Current['responses'][200]['content']['application/vnd.tea-taster+json'];
export type PinnedWheelEnvelope =
  Pinned['responses'][200]['content']['application/vnd.tea-taster+json'];
export type TeaPageEnvelope = List['responses'][200]['content']['application/vnd.tea-taster+json'];
export type TeaTypesEnvelope =
  Types['responses'][200]['content']['application/vnd.tea-taster+json'];
export type SessionEnvelope =
  Session['responses'][200]['content']['application/vnd.tea-taster+json'];
export type ReceiptEnvelope = Save['responses'][
  200 | 201]['content']['application/vnd.tea-taster+json'];
