import { api, navigate } from '@/shared/http';
import type {
  InvitationAcceptedResponse,
  InvitationEnvelope,
  InvitationPreview,
  InvitationProofResponse,
  InvitationSessionResponse,
} from '@/features/memberships/types/invitation.types';

export function inspectInvitation(token: string, signal?: AbortSignal): Promise<InvitationPreview> {
  return api<InvitationPreview>('membership-invitations/inspect/', { token }, 'POST', { signal });
}

export function resumeGuestInvitation(signal?: AbortSignal): Promise<InvitationPreview> {
  return api<InvitationPreview>('membership-invitations/inspect/', undefined, 'GET', { signal });
}

function readInvitationSession(signal?: AbortSignal): Promise<InvitationSessionResponse> {
  return navigate<InvitationSessionResponse>('v2_session', { signal });
}

export async function resumeInvitation(signal?: AbortSignal): Promise<InvitationEnvelope> {
  const session = await readInvitationSession(signal);
  return navigate<InvitationEnvelope>('v2_resume_membership_invitation', {
    relation: 'membership-invitation',
    from: session,
    signal,
  });
}

export function requestInvitationProof(
  from: InvitationEnvelope,
  locale: string,
): Promise<InvitationProofResponse> {
  return navigate<InvitationProofResponse>('v2_request_membership_invitation_proof', {
    relation: 'membership-invitation-proof',
    from,
    body: { locale },
  });
}

export function acceptInvitation(
  from: InvitationEnvelope,
  identity: string,
  code: string,
): Promise<InvitationAcceptedResponse> {
  return navigate<InvitationAcceptedResponse>('v2_accept_membership_invitation', {
    relation: 'membership-invitation-accept',
    from,
    body: { identity, confirm: true, ...(code ? { code } : {}) },
  });
}
