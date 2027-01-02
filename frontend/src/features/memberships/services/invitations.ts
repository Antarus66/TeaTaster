import { navigate } from '@/shared/http';
import type {
  InvitationListResponse,
  InvitationDetailResponse,
  InvitationIssueResponse,
  InvitationRevokeResponse,
  InvitationResendResponse,
  InvitationIssue,
  InvitationResend,
} from '@/features/memberships/types/administration.types';

export function readInvitations(search: string, page: number): Promise<InvitationListResponse> {
  return navigate<InvitationListResponse>('v2_membership_invitations', {
    relation: 'membership-invitations',
    query: { search, page },
  });
}
export function issueInvitation(
  from: InvitationListResponse,
  body: InvitationIssue,
): Promise<InvitationIssueResponse> {
  return navigate<InvitationIssueResponse>('v2_issue_membership_invitation', {
    relation: 'create-membership-invitation',
    from,
    body,
  });
}
export function readInvitation(
  from: InvitationListResponse,
  id: string,
): Promise<InvitationDetailResponse> {
  return navigate<InvitationDetailResponse>('v2_membership_invitation', {
    relation: 'self',
    from,
    id,
  });
}
export function revokeInvitation(
  from: InvitationDetailResponse,
  id: string,
): Promise<InvitationRevokeResponse> {
  return navigate<InvitationRevokeResponse>('v2_revoke_membership_invitation', {
    relation: 'revoke-membership-invitation',
    from,
    id,
    body: { revoke: true },
  });
}
export function resendInvitation(
  from: InvitationDetailResponse,
  id: string,
  body: InvitationResend,
): Promise<InvitationResendResponse> {
  return navigate<InvitationResendResponse>('v2_resend_membership_invitation', {
    relation: 'resend-membership-invitation',
    from,
    id,
    body,
  });
}
