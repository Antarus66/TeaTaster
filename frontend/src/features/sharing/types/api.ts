import type { paths } from '@/shared/types/schema';

type Share = paths['/api/v1/tastings/{id}/share/'];
type Public = paths['/api/v1/public/tastings/{token}/']['get'];

export type GrantId<Method extends 'get' | 'post' | 'patch' | 'delete'> =
  Share[Method]['parameters']['path']['id'];

export type Grant = Share['get']['responses'][200]['content']['application/json'];
export type IssueResponse = Share['post']['responses'][200]['content']['application/json'];
export type ConsentResponse = Share['patch']['responses'][200]['content']['application/json'];
export type RevokeResponse = Share['delete']['responses'][200]['content']['application/json'];

export type IssueRevision = NonNullable<Share['post']['parameters']['header']>['X-Share-Revision'];
export type ConsentRevision = Share['patch']['parameters']['header']['X-Share-Revision'];
export type RevokeRevision = Share['delete']['parameters']['header']['X-Share-Revision'];

// The consent serializer requires a literal boolean, even for a partial update.
type Patch = NonNullable<Share['patch']['requestBody']>['content']['application/json'];
export type ConsentBody = Required<Pick<Patch, 'include_notes'>>;

export interface GrantManager {
  (method: 'GET', revision?: undefined, include?: undefined): Promise<Grant>;
  (method: 'POST', revision?: IssueRevision, include?: undefined): Promise<IssueResponse>;
  (
    method: 'PATCH',
    revision: ConsentRevision,
    include: ConsentBody['include_notes'],
  ): Promise<ConsentResponse>;
  (method: 'DELETE', revision: RevokeRevision, include?: undefined): Promise<RevokeResponse>;
}

export type PublicToken = Public['parameters']['path']['token'];
export type PublicResponse = Public['responses'][200]['content']['application/json'];
