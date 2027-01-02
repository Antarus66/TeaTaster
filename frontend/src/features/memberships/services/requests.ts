import { navigate } from '@/shared/http';
import type {
  GrantPageResponse,
  GrantResponse,
  GrantRevokeResponse,
  MatrixInput,
  MatrixResponse,
  MatrixUpdateResponse,
  PlansResponse,
  PlanResponse,
  PlanCreateResponse,
  PlanUpdateResponse,
  PlanInput,
  PlanUpdate,
  GrantCreateResponse,
  GrantReplaceResponse,
  GrantInput,
  GrantReplacement,
  MemberSearchResponse,
} from '@/features/memberships/types/administration.types';

export function readMatrix(): Promise<MatrixResponse> {
  return navigate<MatrixResponse>('v2_membership_matrix', { relation: 'membership-matrix' });
}
export function updateMatrix(
  from: MatrixResponse,
  body: MatrixInput,
): Promise<MatrixUpdateResponse> {
  return navigate<MatrixUpdateResponse>('v2_update_membership_matrix', {
    relation: 'update-matrix',
    from,
    body,
  });
}
export function readGrants(search: string, page: number): Promise<GrantPageResponse> {
  return navigate<GrantPageResponse>('v2_membership_grants', {
    relation: 'membership-grants',
    query: { search, page },
  });
}
export function readGrant(from: GrantPageResponse, id: string): Promise<GrantResponse> {
  return navigate<GrantResponse>('v2_membership_grant', { relation: 'grant', from, id });
}
export function revokeGrant(from: GrantResponse, id: string): Promise<GrantRevokeResponse> {
  return navigate<GrantRevokeResponse>('v2_revoke_membership_grant', {
    relation: 'revoke-grant',
    from,
    id,
  });
}

export function readPlans(): Promise<PlansResponse> {
  return navigate<PlansResponse>('v2_membership_plans', { relation: 'membership-plans' });
}
export function readPlan(from: PlansResponse, id: string): Promise<PlanResponse> {
  return navigate<PlanResponse>('v2_membership_plan', { relation: 'plan', from, id });
}
export function createPlan(from: PlansResponse, body: PlanInput): Promise<PlanCreateResponse> {
  return navigate<PlanCreateResponse>('v2_create_membership_plan', {
    relation: 'create-plan',
    from,
    body,
  });
}
export function updatePlan(
  from: PlanResponse,
  id: string,
  body: PlanUpdate,
): Promise<PlanUpdateResponse> {
  return navigate<PlanUpdateResponse>('v2_update_membership_plan', {
    relation: 'update-plan',
    from,
    id,
    body,
  });
}
export function createGrant(
  from: GrantPageResponse,
  body: GrantInput,
): Promise<GrantCreateResponse> {
  return navigate<GrantCreateResponse>('v2_create_membership_grant', {
    relation: 'create-grant',
    from,
    body,
  });
}
export function replaceGrant(
  from: GrantResponse,
  id: string,
  body: GrantReplacement,
): Promise<GrantReplaceResponse> {
  return navigate<GrantReplaceResponse>('v2_replace_membership_grant', {
    relation: 'replace-grant',
    from,
    id,
    body,
  });
}

export function searchMembers(
  from: GrantPageResponse,
  search: string,
): Promise<MemberSearchResponse> {
  return navigate<MemberSearchResponse>('v2_membership_member_search', {
    relation: 'members',
    from,
    query: { search },
  });
}
