import { api, navigate } from '@/shared/http';
import type {
  InvitationAccepted,
  InvitationEnvelope,
  InvitationPreview,
} from '@/features/memberships/types/invitation.types';

export function inspectInvitation(token: string, signal?: AbortSignal): Promise<InvitationPreview> {
  return api<InvitationPreview>('membership-invitations/inspect/', { token }, 'POST', { signal });
}

export async function resumeInvitation(signal?: AbortSignal): Promise<InvitationEnvelope> {
  const session = await navigate<object>('v2_session', { signal });
  return navigate<InvitationEnvelope>('v2_resume_membership_invitation', {
    relation: 'membership-invitation',
    from: session,
    signal,
  });
}

export function requestInvitationProof(from: InvitationEnvelope, locale: string) {
  return navigate('v2_request_membership_invitation_proof', {
    relation: 'membership-invitation-proof',
    from,
    body: { locale },
  });
}

export async function acceptInvitation(
  from: InvitationEnvelope,
  identity: string,
  code: string,
): Promise<InvitationAccepted> {
  const result = await navigate<{ data: InvitationAccepted }>('v2_accept_membership_invitation', {
    relation: 'membership-invitation-accept',
    from,
    body: { identity, confirm: true, ...(code ? { code } : {}) },
  });
  return result.data;
}
