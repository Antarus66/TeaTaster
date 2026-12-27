import type { paths } from '@/shared/types/schema';

type Types = paths['/api/v2/tea-types/']['get'];
type List = paths['/api/v2/teas/']['get'];
type Create = paths['/api/v2/teas/']['post'];
type Detail = paths['/api/v2/teas/{id}/']['get'];
type Edit = paths['/api/v2/teas/{id}/']['patch'];

export type TeaTypesResponse = Types['responses'][200]['content']['application/json'];
export type TeaQuery = NonNullable<List['parameters']['query']>;
export type TeaPageResponse = List['responses'][200]['content']['application/json'];
export type TeaRow = TeaPageResponse['results'][number];

export type CreateTeaBody = Create['requestBody']['content']['application/json'];
export type CreatedTeaResponse = Create['responses'][201]['content']['application/json'];
export type TeaId = Detail['parameters']['path']['id'];
export type TeaResponse = Detail['responses'][200]['content']['application/json'];

export type UpdateTeaId = Edit['parameters']['path']['id'];
export type TeaValidator = Edit['parameters']['header']['If-Match'];
export type UpdateTeaBody = Edit['requestBody']['content']['application/json'];
export type UpdatedTeaResponse = Edit['responses'][200]['content']['application/json'];

export type TeaTypesEnvelope =
  Types['responses'][200]['content']['application/vnd.tea-taster+json'];
export type TeaPageEnvelope = List['responses'][200]['content']['application/vnd.tea-taster+json'];
export type CreatedTeaEnvelope =
  Create['responses'][201]['content']['application/vnd.tea-taster+json'];
export type UpdatedTeaEnvelope =
  Edit['responses'][200]['content']['application/vnd.tea-taster+json'];

// The collection editor leaves the recorded year untouched.
export type TeaChange =
  | Required<Pick<CreateTeaBody, 'name' | 'type' | 'producer'>>
  | Required<Pick<UpdateTeaBody, 'archive'>>;
