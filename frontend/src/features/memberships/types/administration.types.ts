import type { components, paths } from '@/shared/types/schema';

export type Matrix = components['schemas']['Matrix'];
export type Grant = components['schemas']['Grant'];
export type GrantPage = components['schemas']['GrantPage'];
export type MatrixInput = components['schemas']['PatchedMatrixInputRequest'];
export type Versioned<T> = { data: T; tag: string };
export type MembershipAdministrationApi = {
  readMatrix: () => Promise<Versioned<Matrix>>;
  saveMatrix: (body: MatrixInput, tag: string) => Promise<Versioned<Matrix>>;
  readGrants: (search: string, page: number) => Promise<GrantPage>;
  revokeGrant: (id: string) => Promise<void>;
  searchMembers: (search: string) => Promise<MemberSearch>;
  readInvitations: (search: string, page: number) => Promise<InvitationList>;
  issueInvitation: (body: InvitationIssue) => Promise<void>;
  revokeInvitation: (id: string) => Promise<void>;
  resendInvitation: (id: string, body: InvitationResend) => Promise<void>;
  readPlans: () => Promise<Plan[]>;
  createPlan: (body: PlanInput) => Promise<void>;
  updatePlan: (key: string, body: PlanUpdate) => Promise<void>;
  createGrant: (body: GrantInput) => Promise<void>;
  replaceGrant: (id: string, body: GrantReplacement) => Promise<void>;
};

export type MatrixResponse =
  paths['/api/v2/admin/memberships/matrix/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type GrantPageResponse =
  paths['/api/v2/admin/memberships/grants/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type GrantResponse =
  paths['/api/v2/admin/memberships/grants/{grant_id}/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type MatrixUpdateResponse =
  paths['/api/v2/admin/memberships/matrix/']['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type GrantRevokeResponse =
  paths['/api/v2/admin/memberships/grants/{grant_id}/']['delete']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type Plan = components['schemas']['Plan'];
export type PlanInput = components['schemas']['PlanInputRequest'];
export type PlanUpdate = components['schemas']['PatchedPlanUpdateInputRequest'];
export type GrantInput = components['schemas']['GrantInputRequest'];
export type GrantReplacement = components['schemas']['GrantReplaceInputRequest'];
export type PlansResponse =
  paths['/api/v2/admin/memberships/plans/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type PlanResponse =
  paths['/api/v2/admin/memberships/plans/{key}/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type PlanCreateResponse =
  paths['/api/v2/admin/memberships/plans/']['post']['responses'][201]['content']['application/vnd.tea-taster+json'];
export type PlanUpdateResponse =
  paths['/api/v2/admin/memberships/plans/{key}/']['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type GrantCreateResponse =
  | paths['/api/v2/admin/memberships/grants/']['post']['responses'][200]['content']['application/vnd.tea-taster+json']
  | paths['/api/v2/admin/memberships/grants/']['post']['responses'][201]['content']['application/vnd.tea-taster+json'];
export type GrantReplaceResponse =
  paths['/api/v2/admin/memberships/grants/{grant_id}/replacement/']['post']['responses'][200]['content']['application/vnd.tea-taster+json'];

export type MemberSearch = components['schemas']['MemberSearch'];
export type MemberSearchResponse =
  paths['/api/v2/admin/memberships/members/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type Invitation = components['schemas']['InvitationListRow'];
export type InvitationList = components['schemas']['InvitationList'];
export type InvitationIssue = components['schemas']['InvitationIssueInputRequest'];
export type InvitationResend = components['schemas']['InvitationResendInputRequest'];
export type InvitationListResponse =
  paths['/api/v2/admin/memberships/invitations/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type InvitationDetailResponse =
  paths['/api/v2/admin/memberships/invitations/{invitation_id}/']['get']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type InvitationIssueResponse =
  | paths['/api/v2/admin/memberships/invitations/']['post']['responses'][200]['content']['application/vnd.tea-taster+json']
  | paths['/api/v2/admin/memberships/invitations/']['post']['responses'][201]['content']['application/vnd.tea-taster+json'];
export type InvitationRevokeResponse =
  paths['/api/v2/admin/memberships/invitations/{invitation_id}/']['patch']['responses'][200]['content']['application/vnd.tea-taster+json'];
export type InvitationResendResponse =
  paths['/api/v2/admin/memberships/invitations/{invitation_id}/resend/']['post']['responses'][200]['content']['application/vnd.tea-taster+json'];
