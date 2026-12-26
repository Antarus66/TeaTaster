import type { paths } from '@/shared/types/schema';

type Types = paths['/api/v1/tea-types/']['get'];
type Teas = paths['/api/v1/teas/'];
type Edit = paths['/api/v1/teas/{id}/']['patch'];

export type TeaTypesResponse = Types['responses'][200]['content']['application/json'];
export type TeaPageResponse = Teas['get']['responses'][200]['content']['application/json'];
export type TeaRow = TeaPageResponse['results'][number];
export type TeaQuery = NonNullable<Teas['get']['parameters']['query']>;
export type TeaId = Edit['parameters']['path']['id'];
export type CreateTeaBody = Teas['post']['requestBody']['content']['application/json'];
export type UpdateTeaBody = NonNullable<Edit['requestBody']>['content']['application/json'];

// The collection editor leaves the recorded year untouched.
export type TeaChange =
  | Required<Pick<CreateTeaBody, 'name' | 'type' | 'producer'>>
  | Required<Pick<UpdateTeaBody, 'archive'>>;
