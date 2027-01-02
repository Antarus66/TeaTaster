import type { paths } from '@/shared/types/schema';

export type InvitationPreview =
  paths['/api/v2/membership-invitations/inspect/']['post']['responses'][200]['content']['application/json'];
export type InvitationEnvelope =
  paths['/api/v2/membership-invitations/inspect/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type InvitationProofResponse =
  paths['/api/v2/membership-invitations/proof/']['post']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type InvitationAcceptedResponse =
  paths['/api/v2/membership-invitations/accept/']['post']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type InvitationAccepted = InvitationAcceptedResponse['data'];
export type InvitationSessionResponse =
  paths['/api/v2/session/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
