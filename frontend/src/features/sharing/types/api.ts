import type { paths } from '@/shared/types/schema';
import type { ObservedGrant } from '@/features/sharing/types/controls';

type Share = paths['/api/v1/tastings/{id}/share/'];
type Public = paths['/api/v1/public/tastings/{token}/']['get'];

export type GrantId<Method extends 'get' | 'post' | 'patch' | 'delete'> =
  Share[Method]['parameters']['path']['id'];

export type GrantResponse = Share['get']['responses'][200]['content']['application/json'];
export type IssueResponse = Share['post']['responses'][200]['content']['application/json'];
export type ConsentResponse = Share['patch']['responses'][200]['content']['application/json'];
export type RevokeResponse = Share['delete']['responses'][200]['content']['application/json'];

// v1 also accepts a legacy revision. First-party writes always require If-Match.
export type IfMatch<Method extends 'post' | 'patch' | 'delete'> = Required<
  Share[Method]['parameters']['header']
>['If-Match'];
export type ConsentBody = Share['patch']['requestBody']['content']['application/json'];

type LegacyGrant = GrantResponse & { etag: Share['get']['responses'][200]['headers']['ETag'] };
export type Grant = LegacyGrant | ObservedGrant;
export type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface GrantManager {
  (method: 'GET'): Promise<Grant>;
  (method: 'POST', etag: IfMatch<'post'>): Promise<Grant>;
  (method: 'PATCH', etag: IfMatch<'patch'>, include: ConsentBody['include_notes']): Promise<Grant>;
  (method: 'DELETE', etag: IfMatch<'delete'>): Promise<Grant>;
}

export type PublicToken = Public['parameters']['path']['token'];
export type PublicResponse = Public['responses'][200]['content']['application/json'];
