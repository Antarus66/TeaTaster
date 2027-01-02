import { observedTag } from '@/shared/http';
import {
  readMatrix,
  updateMatrix,
  readGrants,
  readGrant,
  revokeGrant,
} from '@/features/memberships/services/requests';
import type {
  MembershipAdministrationApi,
  MatrixInput,
  MatrixResponse,
  GrantPageResponse,
} from '@/features/memberships/types/administration.types';

export function membershipAdministrationApi(): MembershipAdministrationApi {
  let matrix: MatrixResponse | undefined;
  let grants: GrantPageResponse | undefined;
  return {
    async readMatrix() {
      matrix = await readMatrix();
      return { data: matrix.data, tag: observedTag(matrix) };
    },
    async saveMatrix(body: MatrixInput, tag: string) {
      if (!matrix || observedTag(matrix) !== tag) throw Error('Refresh plans');

      matrix = await updateMatrix(matrix, body);
      return { data: matrix.data, tag: observedTag(matrix) };
    },
    async readGrants(search, page) {
      grants = await readGrants(search, page);
      return grants.data;
    },
    async revokeGrant(id) {
      if (!grants || !grants.data.results.some((grant) => grant.id === id))
        {throw Error('Refresh grants');}

      const grant = await readGrant(grants, id);
      await revokeGrant(grant, id);
    },
  };
}
