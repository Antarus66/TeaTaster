import { navigate } from '@/shared/http';
import type {
  GrantPageResponse,
  GrantResponse,
  GrantRevokeResponse,
  MatrixInput,
  MatrixResponse,
  MatrixUpdateResponse,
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
