import { observedTag } from '@/shared/http';
import {
  readInvitations,
  issueInvitation,
  readInvitation,
  revokeInvitation,
  resendInvitation,
} from '@/features/memberships/services/invitations';
import {
  readMatrix,
  updateMatrix,
  readGrants,
  readGrant,
  revokeGrant,
  readPlans,
  readPlan,
  createPlan,
  updatePlan,
  createGrant,
  replaceGrant,
  searchMembers,
} from '@/features/memberships/services/requests';
import type {
  MembershipAdministrationApi,
  MatrixInput,
  MatrixResponse,
  GrantPageResponse,
  PlansResponse,
  InvitationListResponse,
} from '@/features/memberships/types/administration.types';

export function membershipAdministrationApi(): MembershipAdministrationApi {
  let matrix: MatrixResponse | undefined;
  let grants: GrantPageResponse | undefined;
  let plans: PlansResponse | undefined;
  let invitations: InvitationListResponse | undefined;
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
    async readInvitations(search, page) {
      invitations = await readInvitations(search, page);
      return invitations.data;
    },
    async issueInvitation(body) {
      if (!invitations) throw Error('Refresh invitations');

      await issueInvitation(invitations, body);
    },
    async revokeInvitation(id) {
      if (!invitations || !invitations.data.results.some((row) => row.id === id)) {
        throw Error('Refresh invitations');
      }

      const detail = await readInvitation(invitations, id);
      await revokeInvitation(detail, id);
    },
    async resendInvitation(id, body) {
      if (!invitations || !invitations.data.results.some((row) => row.id === id)) {
        throw Error('Refresh invitations');
      }

      const detail = await readInvitation(invitations, id);
      await resendInvitation(detail, id, body);
    },
    async searchMembers(search) {
      if (!grants) throw Error('Refresh grants');

      const result = await searchMembers(grants, search);
      return result.data;
    },
    async readPlans() {
      plans = await readPlans();
      return plans.data;
    },
    async createPlan(body) {
      if (!plans) throw Error('Refresh plans');

      await createPlan(plans, body);
    },
    async updatePlan(key, body) {
      if (!plans || !plans.data.some((plan) => plan.key === key)) throw Error('Refresh plans');

      const plan = await readPlan(plans, key);
      await updatePlan(plan, key, body);
    },
    async createGrant(body) {
      if (!grants) throw Error('Refresh grants');

      await createGrant(grants, body);
    },
    async replaceGrant(id, body) {
      if (!grants || !grants.data.results.some((grant) => grant.id === id)) {
        throw Error('Refresh grants');
      }

      const grant = await readGrant(grants, id);
      await replaceGrant(grant, id, body);
    },
    async revokeGrant(id) {
      if (!grants || !grants.data.results.some((grant) => grant.id === id)) {
        throw Error('Refresh grants');
      }

      const grant = await readGrant(grants, id);
      await revokeGrant(grant, id);
    },
  };
}
