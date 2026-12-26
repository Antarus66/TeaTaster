import type { paths } from '@/shared/types/schema';

type Sharing = paths['/api/v2/tastings/{id}/sharing/'];
type Public = paths['/api/v2/public/tastings/{token}/']['get'];

export type SharingId = Sharing['get']['parameters']['path']['id'];
export type SharingResponse = Sharing['get']['responses'][200]['content']['application/json'];

export type UpdateSharingId = Sharing['patch']['parameters']['path']['id'];
export type SharingTag = Sharing['patch']['parameters']['header']['If-Match'];
type SharingBody = Sharing['patch']['requestBody']['content']['application/json'];
// TypeScript's structural union permits both properties. Consent is a separate decision.
export type SharingChange = SharingBody & ({ enabled?: never } | { include_notes?: never });
export type UpdateSharingResponse =
  Sharing['patch']['responses'][200]['content']['application/json'];

export type PublicToken = Public['parameters']['path']['token'];
export type PublicResponse = Public['responses'][200]['content']['application/json'];
