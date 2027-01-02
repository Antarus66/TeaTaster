import { actionInput } from '@/shared/http/navigation/actions';
import { only, record, matchesOwner, type Observation } from '@/shared/http/navigation/session';
import { registered } from '@/shared/http/validation/dispatch';

const filters = 'aroma,end,name,page,producer,rating,start,type,zone';
const links: Record<string, string[]> = {
  v2_membership_member_search: ['members'],
  v2_membership_matrix: ['membership-matrix', 'matrix', 'self'],
  v2_membership_plans: ['membership-plans', 'self'],
  v2_membership_grants: ['membership-grants', 'self', 'next', 'prev'],
  v2_membership_grant: ['grant', 'self'],
  v2_membership_plan: ['plan', 'self'],
  v2_resume_membership_invitation: ['membership-invitation'],
  v2_membership_invitations: ['membership-invitations', 'self', 'next'],
  v2_membership_invitation: ['self'],
  v2_terms: ['terms'],
  v2_account: ['account'],
  v2_export_account: ['export-account'],
  v2_current_wheel: ['current-wheel'],
  v2_pinned_wheel: ['wheel'],
  v2_tea_types: ['tea-types'],
  v2_teas: ['teas', 'next'],
  v2_tea_detail: ['self'],
  v2_timeline: ['timeline', 'next', 'prev'],
  v2_tasting_detail: ['tasting', 'review'],
  v2_trash: ['trash', 'next'],
  v2_sharing: ['sharing'],
  v2_state: ['state'],
};

export type Visit = {
  relation?: string;
  id?: number | string;
  token?: string;
  from?: object;
  query?: object;
  body?: object;
  signal?: AbortSignal;
};

export function destination(operation: string, method: string, href: string, subject?: string) {
  if (
    !/^\/api\/v2\/(?:[A-Za-z0-9_-]+\/)+(?:\?[^?#\s\\]+)?$/.test(href) ||
    !registered(operation, method, href, subject)
  ) {
    throw Error('Unregistered target');
  }

  return href;
}

function params(input: object | undefined, allowed: string) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(input ?? {})) {
    if (!allowed.split(',').includes(key)) throw Error('Unknown filter');

    if (value === undefined) continue;

    if (!['boolean', 'string', 'number'].includes(typeof value)) throw Error('Invalid parameter');

    if (
      key === 'archived'
        ? typeof value !== 'boolean'
        : ['type', 'rating', 'page'].includes(key)
          ? !Number.isSafeInteger(value) || value < 1 || (key === 'rating' && value > 5)
          : typeof value !== 'string'
    ) {
      throw Error('Invalid filter');
    }

    if (
      key === 'search' &&
      (typeof value !== 'string' || value.length > 100 || value.includes('\0'))
    ) {
      throw Error('Invalid search');
    }

    query.set(key, String(value));
  }

  return query.size ? '?' + query.toString() : '';
}

function expand(href: string, name: string, { id, query }: Visit) {
  if (name === 'teas' || name === 'timeline') {
    const fields = name === 'teas' ? 'archived' : filters;
    const suffix = '{?' + fields + '}';

    if (!href.endsWith(suffix) || href.slice(0, -suffix.length).includes('?')) {
      throw Error('Unsupported template');
    }

    return href.slice(0, -suffix.length) + params(query, fields);
  }

  if (name === 'members') {
    if (!href.endsWith('{?search}') || !query || typeof record(query).search !== 'string') {
      throw Error('Invalid member search');
    }

    const search = record(query).search;

    if (
      typeof search !== 'string' ||
      search.trim() !== search ||
      search.length < 2 ||
      search.length > 100
    ) {
      throw Error('Invalid member search');
    }

    return href.slice(0, -'{?search}'.length) + params(query, 'search');
  }

  if (name === 'membership-grants' || name === 'membership-invitations') {
    if (href.includes('?')) throw Error('Unexpected query');

    return href + params(query, 'search,page');
  }

  if ((name === 'grant' || name === 'plan') && href.includes('{id}')) {
    if (
      typeof id !== 'string' ||
      (name === 'grant'
        ? !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
        : !/^[A-Za-z0-9_-]{1,50}$/.test(id))
    ) {
      throw Error('Invalid identifier');
    }

    return href.replace('{id}', id);
  }

  if (query || href.includes('?')) throw Error('Unexpected query');

  if ((name === 'tasting' || name === 'wheel') && href.includes('{id}')) {
    if (!id) throw Error('Missing identifier');

    return href.replace('{id}', String(id));
  }

  return href;
}

function continuation(context: Observation, operation: string, href: string, relation: string) {
  if (context.operation !== operation) throw Error('Wrong page source');

  const [path, search] = href.split('?');
  const [previousPath, previousSearch] = context.href.split('?');

  if (path !== previousPath || !search || /%(?![a-f0-9]{2})/i.test(search)) {
    throw Error('Invalid page');
  }

  const field =
    operation === 'v2_timeline' ||
    operation === 'v2_membership_grants' ||
    operation === 'v2_membership_invitations'
      ? 'page'
      : 'cursor';
  const before = new URLSearchParams(previousSearch);
  const after = new URLSearchParams(search);
  const value = after.get(field);

  if (
    !value ||
    value === before.get(field) ||
    [...after.keys()].some((k) => after.getAll(k).length !== 1)
  ) {
    throw Error('Missing continuation');
  }

  if (field === 'page') {
    const delta = relation === 'prev' ? -1 : 1;

    if (String(Number(before.get(field) ?? 1) + delta) !== value || Number(value) < 1) {
      throw Error('Wrong page');
    }
  }

  for (const fields of [before, after]) {
    fields.delete(field);
    fields.sort();
  }

  if (before.toString() !== after.toString()) throw Error('Changed filters');

  return href;
}

function navigation(
  source: Record<string, unknown>,
  context: Observation,
  operation: string,
  relation: string,
  visit: Visit,
) {
  const link = record(record(source._links)[relation]);
  only(link, ['href']);

  if (typeof link.href !== 'string' || visit.body) throw Error('Invalid link');

  const href =
    relation === 'next' || relation === 'prev'
      ? continuation(context, operation, link.href, relation)
      : expand(link.href, relation, visit);
  return { href, method: 'GET', ifMatch: undefined, body: undefined };
}

function selected(context: Observation, id?: number | string) {
  if (
    id !== undefined &&
    (typeof id === 'number'
      ? !Number.isSafeInteger(id) || id < 1
      : !/^[A-Za-z0-9_-]{1,50}$/.test(id))
  ) {
    throw Error('Invalid subject');
  }

  const { controls, subject } = context;

  if (subject !== undefined && subject !== id) throw Error('Wrong subject');

  if (id !== undefined && controls._items) return record(record(controls._items)[String(id)]);

  return controls;
}

const origins: Record<string, string[]> = {
  v2_session: [
    'membership-invitations',
    'membership-invitation',
    'membership-matrix',
    'membership-plans',
    'membership-grants',
    'terms',
    'account',
    'current-wheel',
    'wheel',
    'tea-types',
    'teas',
    'tasting',
    'timeline',
    'trash',
    'create-tea',
    'save-tasting',
    'sign-out',
  ],
  v2_membership_matrix: ['self', 'update-matrix'],
  v2_update_membership_matrix: ['self', 'update-matrix'],
  v2_membership_plans: ['self', 'matrix', 'plan', 'create-plan'],
  v2_membership_plan: ['self', 'update-plan', 'delete-plan'],
  v2_update_membership_plan: ['self', 'update-plan', 'delete-plan'],
  v2_membership_grants: ['self', 'next', 'prev', 'grant', 'members', 'create-grant'],
  v2_membership_grant: ['self', 'revoke-grant', 'replace-grant'],
  v2_revoke_membership_grant: ['self', 'revoke-grant', 'replace-grant'],
  v2_replace_membership_grant: ['self', 'revoke-grant', 'replace-grant'],
  v2_membership_invitations: ['self', 'next', 'create-membership-invitation'],
  v2_membership_invitation: [
    'self',
    'revoke-membership-invitation',
    'resend-membership-invitation',
  ],
  v2_revoke_membership_invitation: [
    'self',
    'revoke-membership-invitation',
    'resend-membership-invitation',
  ],
  v2_resume_membership_invitation: ['membership-invitation-proof', 'membership-invitation-accept'],
  v2_terms: ['accept-terms', 'dismiss-notice'],
  v2_account: ['export-account', 'delete-account'],
  v2_teas: ['next', 'self', 'edit-tea', 'archive', 'reactivate'],
  v2_tea_detail: ['edit-tea', 'archive', 'reactivate'],
  v2_create_tea: ['edit-tea', 'archive', 'reactivate'],
  v2_update_tea: ['edit-tea', 'archive', 'reactivate'],
  v2_timeline: ['next', 'prev', 'review'],
  v2_save_tasting: ['review'],
  v2_tasting_detail: ['edit-metadata', 'sharing', 'state', 'move-to-trash'],
  v2_correct_tasting: ['edit-metadata', 'sharing', 'state', 'move-to-trash'],
  v2_state: ['restore', 'move-to-trash', 'review'],
  v2_set_state: ['restore', 'move-to-trash', 'review'],
  v2_trash: ['next', 'purge', 'state', 'restore'],
  v2_sharing: ['enable-sharing', 'disable-sharing', 'change-note-consent'],
  v2_update_sharing: ['enable-sharing', 'disable-sharing', 'change-note-consent'],
};

export function target(operation: string, visit: Visit, context: Observation) {
  const { relation = '', id } = visit;

  if (
    typeof id === 'string' &&
    ![
      'v2_membership_invitation',
      'v2_revoke_membership_invitation',
      'v2_resend_membership_invitation',
      'v2_membership_grant',
      'v2_revoke_membership_grant',
      'v2_replace_membership_grant',
      'v2_membership_plan',
      'v2_update_membership_plan',
      'v2_delete_membership_plan',
    ].includes(operation)
  ) {
    throw Error('Invalid numeric identifier');
  }

  if (!origins[context.operation]?.includes(relation)) throw Error('Unexpected relation');

  if (relation === 'grant') {
    const rows = record(context.controls.data).results;

    if (!Array.isArray(rows) || !rows.some((row) => record(row).id === id)) {
      throw Error('Unlisted grant');
    }
  }

  if (relation === 'plan') {
    const rows = context.controls.data;

    if (!Array.isArray(rows) || !rows.some((row) => record(row).key === id)) {
      throw Error('Unlisted plan');
    }
  }

  if (
    operation === 'v2_accept_membership_invitation' &&
    !matchesOwner(record(visit.body).identity)
  ) {
    throw Error('Account changed');
  }

  const source = selected(context, id);

  if (
    relation === 'tasting' ||
    relation === 'wheel' ||
    relation === 'grant' ||
    relation === 'plan'
  ) {
    const control = record(record(source._links)[relation]);

    if (typeof control.href !== 'string' || !control.href.includes('{id}')) {
      throw Error('Expected template');
    }
  }

  const targeted =
    source !== context.controls ||
    (relation === 'move-to-trash' &&
      context.operation !== 'v2_state' &&
      context.operation !== 'v2_set_state');
  const result =
    Object.hasOwn(links, operation) && links[operation].includes(relation)
      ? navigation(source, context, operation, relation, visit)
      : actionInput(
          operation,
          relation,
          record(source._actions)[relation],
          visit.body,
          context.tag,
          targeted,
        );
  const { href, method } = result;

  if (method !== 'GET' && (visit.query || href.includes('?'))) {
    throw Error('Unexpected action query');
  }

  destination(operation, method, href, id === undefined ? undefined : String(id));
  return result;
}

export function inspectPage(document: Record<string, unknown>, headers: Headers) {
  const rows = record(document.data).results;
  const items = record(document._items);

  if (!Array.isArray(rows) || Object.keys(items).length !== rows.length) {
    throw Error('Invalid rows');
  }

  const ids = new Set();

  for (const row of rows) {
    const id = record(row).id;

    if (
      typeof id !== 'number' ||
      !Number.isSafeInteger(id) ||
      id < 1 ||
      ids.has(id) ||
      !Object.hasOwn(items, id)
    ) {
      throw Error('Mismatched row');
    }

    ids.add(id);
  }

  const navigation = record(document._links);
  const links = ['prev', 'next']
    .filter((rel) => Object.hasOwn(navigation, rel))
    .map((rel) => '<' + record(navigation[rel]).href + '>; rel="' + rel + '"');

  if ((headers.get('Link') ?? '') !== links.join(', ')) throw Error('Ambiguous pagination');
}

export function inspectInvitationPage(document: Record<string, unknown>, headers: Headers) {
  const data = record(document.data);
  const rows = data.results;
  const items = record(document._items);

  if (!Array.isArray(rows) || rows.length > 50 || Object.keys(items).length !== rows.length) {
    throw Error('Invalid invitation rows');
  }

  const ids = new Set<string>();

  for (const row of rows) {
    const id = record(row).id;

    if (
      typeof id !== 'string' ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) ||
      ids.has(id) ||
      !Object.hasOwn(items, id)
    ) {
      throw Error('Mismatched invitation row');
    }

    ids.add(id);
  }

  const links = record(document._links);

  if ((data.next === null) !== !Object.hasOwn(links, 'next')) {
    throw Error('Invalid invitation continuation');
  }

  if (
    data.next !== null &&
    (typeof data.next !== 'number' || !Number.isSafeInteger(data.next) || data.next < 2)
  ) {
    throw Error('Invalid invitation page');
  }

  const next = Object.hasOwn(links, 'next') ? '<' + record(links.next).href + '>; rel="next"' : '';

  if ((headers.get('Link') ?? '') !== next) throw Error('Invalid invitation continuation');
}
