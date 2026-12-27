import type { paths } from '@/shared/types/schema';

type Detail = paths['/api/v2/tastings/{id}/']['get'];
type Sharing = paths['/api/v2/tastings/{id}/sharing/'];
type Public = paths['/api/v2/public/tastings/{token}/']['get'];

export type DetailId = Detail['parameters']['path']['id'];
export type DetailEnvelope = Detail['responses'][200]['content']['application/vnd.tea-taster+json'];
export type SharingEnvelope =
  Sharing['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type UpdateSharingEnvelope =
  Sharing['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type PublicEnvelope = Public['responses'][200]['content']['application/vnd.tea-taster+json'];
export type ObservedGrant = SharingEnvelope['data'] & {
  etag: Sharing['get']['responses'][200]['headers']['ETag'];
};
