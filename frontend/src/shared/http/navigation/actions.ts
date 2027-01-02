import {
  acceptance,
  fields,
  list,
  tea,
  correction,
  submission,
  purge,
  consent,
  membershipMatrix,
  membershipPlan,
  membershipGrant,
  invitationProof,
  invitationAcceptance,
  invitationIssue,
  invitationResend,
} from '@/shared/http/navigation/fields';

type Contract = {
  operation: string;
  method: 'POST' | 'PATCH' | 'DELETE';
  input?: string;
  fixed?: Record<string, string | boolean>;
  check?: (body: unknown) => boolean;
  proof?: boolean;
};

const contracts = new Map<string, Contract>([
  [
    'dismiss-notice',
    {
      operation: 'v2_dismiss_notice',
      method: 'POST',
      check: (body) =>
        fields(body, ['version']) &&
        typeof body.version === 'string' &&
        body.version.length > 0 &&
        body.version.length <= 64,
    },
  ],
  ['accept-terms', { operation: 'v2_accept_terms', method: 'POST', check: acceptance }],
  ['delete-account', { operation: 'v2_delete_account', method: 'DELETE' }],
  ['sign-out', { operation: 'v2_delete_session', method: 'DELETE' }],
  ['create-tea', { operation: 'v2_create_tea', method: 'POST', check: tea }],
  ['edit-tea', { operation: 'v2_update_tea', method: 'PATCH', check: (body) => tea(body, true) }],
  ['archive', { operation: 'v2_update_tea', method: 'PATCH', fixed: { archive: true } }],
  ['reactivate', { operation: 'v2_update_tea', method: 'PATCH', fixed: { archive: false } }],
  ['save-tasting', { operation: 'v2_save_tasting', method: 'POST', check: submission }],
  ['edit-metadata', { operation: 'v2_correct_tasting', method: 'PATCH', check: correction }],
  ['move-to-trash', { operation: 'v2_set_state', method: 'PATCH', fixed: { state: 'trashed' } }],
  ['restore', { operation: 'v2_set_state', method: 'PATCH', fixed: { state: 'active' } }],
  [
    'enable-sharing',
    {
      operation: 'v2_update_sharing',
      method: 'PATCH',
      input: 'sharing-enabled',
      fixed: { enabled: true },
    },
  ],
  [
    'disable-sharing',
    {
      operation: 'v2_update_sharing',
      method: 'PATCH',
      input: 'sharing-enabled',
      fixed: { enabled: false },
    },
  ],
  ['change-note-consent', { operation: 'v2_update_sharing', method: 'PATCH', check: consent }],
  [
    'update-matrix',
    {
      operation: 'v2_update_membership_matrix',
      method: 'PATCH',
      input: 'update-membership-matrix',
      check: membershipMatrix,
    },
  ],
  [
    'create-plan',
    {
      operation: 'v2_create_membership_plan',
      method: 'POST',
      input: 'create-membership-plan',
      check: membershipPlan,
    },
  ],
  [
    'update-plan',
    {
      operation: 'v2_update_membership_plan',
      method: 'PATCH',
      input: 'update-membership-plan',
      check: (body) => membershipPlan(body, true),
    },
  ],
  [
    'delete-plan',
    {
      operation: 'v2_delete_membership_plan',
      method: 'DELETE',
      input: 'delete-membership-plan',
      proof: true,
    },
  ],
  [
    'create-grant',
    {
      operation: 'v2_create_membership_grant',
      method: 'POST',
      input: 'create-membership-grant',
      check: membershipGrant,
    },
  ],
  [
    'revoke-grant',
    {
      operation: 'v2_revoke_membership_grant',
      method: 'DELETE',
      input: 'revoke-membership-grant',
      proof: true,
    },
  ],
  [
    'replace-grant',
    {
      operation: 'v2_replace_membership_grant',
      method: 'POST',
      input: 'replace-membership-grant',
      proof: true,
      check: (body) => membershipGrant(body, true),
    },
  ],
  [
    'membership-invitation-proof',
    { operation: 'v2_request_membership_invitation_proof', method: 'POST', check: invitationProof },
  ],
  [
    'membership-invitation-accept',
    { operation: 'v2_accept_membership_invitation', method: 'POST', check: invitationAcceptance },
  ],
  [
    'create-membership-invitation',
    { operation: 'v2_issue_membership_invitation', method: 'POST', check: invitationIssue },
  ],
  [
    'revoke-membership-invitation',
    {
      operation: 'v2_revoke_membership_invitation',
      method: 'PATCH',
      check: (body) => fields(body, ['revoke']) && body.revoke === true,
    },
  ],
  [
    'resend-membership-invitation',
    { operation: 'v2_resend_membership_invitation', method: 'POST', check: invitationResend },
  ],
  ['purge', { operation: 'v2_purge', method: 'POST', check: purge }],
]);

const keys = ['href', 'method', 'type', 'input', 'values', 'requires'];
const patchKeys = [...keys, 'validator'];

function proof(operation: string, validator: unknown, tag: string | null, targeted: boolean) {
  const rowAction = operation === 'v2_update_tea' || operation === 'v2_set_state';

  if (targeted ? !rowAction : validator !== 'self') throw Error('Unexpected action proof source');

  const source = targeted ? validator : tag;

  if (typeof source !== 'string' || !/^"[\x21\x23-\x7e\x80-\xff]+"$/.test(source)) {
    throw Error('Expected one strong ETag');
  }

  return source;
}

function checkValues(contract: Contract, values: unknown, body: unknown) {
  const fixed = contract.fixed ?? {};

  if (
    !fields(values, Object.keys(fixed)) ||
    Object.entries(fixed).some(([key, value]) => values[key] !== value)
  ) {
    throw Error('Unexpected fixed action values');
  }

  if (contract.check ? !contract.check(body) : body !== undefined) {
    throw Error('Invalid action input');
  }
}

export function actionInput(
  operation: string,
  relation: string,
  action: unknown,
  body: unknown,
  tag: string | null,
  targeted: boolean,
): { href: string; method: string; body?: unknown; ifMatch?: string } {
  const contract = contracts.get(relation);

  if (!contract || contract.operation !== operation) throw Error('Unexpected action operation');

  const { method } = contract;
  const patch = method === 'PATCH';
  const needsProof = patch || contract.proof === true;
  const required = needsProof ? ['csrf', 'if-match'] : ['csrf'];

  if (!fields(action, needsProof ? patchKeys : keys)) throw Error('Invalid action control');

  const { href, input, requires, type, values } = action;

  if (
    typeof href !== 'string' ||
    !href ||
    action.method !== method ||
    input !== (contract.input ?? relation) ||
    type !== (relation === 'sign-out' ? 'none' : 'application/json') ||
    !list(requires) ||
    requires.length !== required.length ||
    required.some((name, index) => requires[index] !== name)
  ) {
    throw Error('Unexpected action control');
  }

  if (relation === 'delete-account') {
    if (
      !fields(values, ['confirmation']) ||
      typeof values.confirmation !== 'string' ||
      !/^[0-9a-f]{64}$/.test(values.confirmation) ||
      !fields(body, ['confirm', 'confirmation']) ||
      body.confirm !== true ||
      body.confirmation !== values.confirmation
    ) {
      throw Error('Confirm the reviewed account again');
    }

    return { href, method, body };
  }

  checkValues(contract, values, body);

  if (!needsProof) return method === 'DELETE' ? { href, method } : { href, method, body };

  const ifMatch = proof(operation, action.validator, tag, targeted);
  return { href, method, body: contract.fixed ? { ...contract.fixed } : body, ifMatch };
}
