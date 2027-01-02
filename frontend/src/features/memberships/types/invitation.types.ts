import type { components } from '@/shared/types/schema';

export type InvitationPreview = components['schemas']['InvitationPreview'];
export type InvitationAccepted = components['schemas']['InvitationAccepted'];
export type InvitationEnvelope = { data: InvitationPreview };
