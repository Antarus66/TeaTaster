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
