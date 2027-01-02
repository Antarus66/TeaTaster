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
