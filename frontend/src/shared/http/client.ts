import { Failure, responseFailure } from '@/shared/http/failure';
import { checkResponse, isAccountRead, knownSuccess } from '@/shared/http/validation/dispatch';

import { rejectDuplicateNames } from '@/shared/http/validation/json';
import {
  confirmOwner,
  beginSession,
  observation,
  published,
  record,
  resetDiscovery,
} from '@/shared/http/navigation/session';
import {
  destination,
  inspectPage,
  inspectInvitationPage,
  target,
  type Visit,
} from '@/shared/http/navigation/targets';

const vendor = 'application/vnd.tea-taster+json';
export { Failure };

export type ResponseMetadata = { status: number; headers: Headers };
export type ResponseObserver = (response: ResponseMetadata) => void;
type RequestOptions = {
  onResponse?: ResponseObserver;
  ifMatch?: string;
  signal?: AbortSignal;
  version?: 'v1' | 'v2';
  mailKey?: {
    header: 'X-Email-Verification-Key' | 'X-Password-Reset-Key';
    value: string;
  };
};

function apiPath(version: 'v1' | 'v2', path: string) {
  if (version !== 'v1' && version !== 'v2') throw new Error('Unsupported API version');

  // Inspect decoded segments for traversal without rewriting opaque tokens or queries.
  const route = decodeURIComponent(path.split('?', 1)[0]);

  if (
    !route ||
    route.startsWith('/') ||
    /^[a-z][a-z0-9+.-]*:/i.test(route) ||
    route.includes('\\') ||
    /[\s#]/.test(path) ||
    route.split('/').some((part) => part === '.' || part === '..')
  ) {
    throw new Error('Expected a relative API path');
  }

  return '/api/' + version + '/' + path;
}

// Forward one opaque strong tag exactly as received. Never infer it from a JSON revision.
export function strongETag(tag: string | null | undefined): string {
  if (typeof tag !== 'string' || !/^"[\x21\x23-\x7e\x80-\xff]+"$/.test(tag)) {
    throw new Error('Expected one strong ETag');
  }

  return tag;
}

async function request<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? 'GET' : 'POST',
  options: RequestOptions = {},
) {
  if (typeof options !== 'object' || !options || 'revision' in options) {
    throw new Error('Unsupported request options');
  }

  const { version = 'v2', ifMatch, mailKey, onResponse, signal } = options;

  if (
    version === 'v1' &&
    (path !== 'ready/' ||
      !['GET', 'HEAD'].includes(method) ||
      body !== undefined ||
      ifMatch !== undefined)
  ) {
    throw new Error('Only the internal readiness probe uses v1');
  }

  const url = apiPath(version, path);

  if (mailKey && (method !== 'GET' || !url.startsWith('/api/v2/account/auth/'))) {
    throw new Error('Unsupported mail link request');
  }

  const token = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] || '';
  const res = await fetch(url, {
    method,
    mode: 'same-origin',
    credentials: 'same-origin',
    redirect: 'error',
    signal,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': token,
      ...(ifMatch !== undefined ? { 'If-Match': strongETag(ifMatch) } : {}),
      ...(mailKey ? { [mailKey.header]: mailKey.value } : {}),
    },
    body: JSON.stringify(body),
  });

  const data = await readResponse<T>(res, url, method, version, onResponse);
  return { data, status: res.status };
}

async function readResponse<T>(
  res: Response,
  path: string,
  method: string,
  version: 'v1' | 'v2',
  onResponse?: ResponseObserver,
  negotiated = false,
): Promise<T | undefined> {
  const { status, headers } = res;
  const key = { method, path, status, media: headers.get('content-type') };
  const metadata = { status, headers };

  // HEAD has no representation and is verified separately from schema operations.
  const head = method.toUpperCase() === 'HEAD';

  if (head || status === 204) {
    if (!head) checkResponse(key, undefined);

    onResponse?.(metadata);

    if (!res.ok) throw responseFailure(res, version);

    return;
  }

  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    checkResponse(key, undefined, undefined, text ? 'invalid-json' : 'missing-body');

    if (!res.ok) {
      onResponse?.(metadata);
      throw responseFailure(res, version);
    }

    throw new SyntaxError('Invalid JSON response');
  }

  checkResponse(key, data);

  if (negotiated && res.ok && key.media?.split(';', 1)[0].trim().toLowerCase() !== vendor) {
    throw Error('Expected negotiated response');
  }

  if (res.ok && (negotiated || isAccountRead(key))) rejectDuplicateNames(text);

  onResponse?.(metadata);

  if (!res.ok) throw responseFailure(res, version, data);

  // The caller supplies T. Dispatch validates the actual operation before this boundary.
  return data as T;
}

export async function api<T>(
  path: string,
  body?: unknown,
  method?: string,
  options?: RequestOptions,
): Promise<T> {
  const { data, status } = await request<T>(path, body, method, options);

  if (data === undefined) throw new Failure(status, 'Expected response data');

  return data;
}

export async function sendRequest(
  path: string,
  body?: unknown,
  method?: string,
  options?: RequestOptions,
): Promise<void> {
  await request(path, body, method, options);
}

type Selection = { href: string; method: string; body?: unknown; ifMatch?: string };
async function follow<T>(
  selection: Selection,
  signal?: AbortSignal,
  csrf?: string,
  isolated = false,
) {
  const { href, method, ifMatch, body } = selection;

  if (method !== 'GET' && !csrf) throw Error('Missing CSRF');

  const response = await fetch(href, {
    method,
    mode: 'same-origin',
    credentials: isolated ? 'omit' : 'same-origin',
    redirect: 'error',
    cache: 'no-store',
    signal,
    headers: {
      Accept: vendor,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(method === 'GET' ? {} : { 'X-CSRFToken': csrf ?? '' }),
      ...(ifMatch ? { 'If-Match': strongETag(ifMatch) } : {}),
    },
    body: JSON.stringify(body),
  });

  if (response.redirected || (response.status >= 300 && response.status < 400)) {
    throw Error('Unsupported redirect');
  }

  const data = await readResponse<T>(response, href, method, 'v2', undefined, true);

  if (!knownSuccess(method, href, response.status)) throw Error('Unexpected success status');

  return { data, headers: response.headers };
}

async function entry<T>(operation: string, visit: Visit): Promise<T> {
  const publicRead = operation === 'v2_public_tasting';
  const token = visit.token;

  if (publicRead && (!token || !/^[a-zA-Z0-9_-]+$/.test(token))) {
    throw Error('Invalid public token');
  }

  const path = publicRead
    ? '/api/v2/public/tastings/' + encodeURIComponent(token ?? '') + '/'
    : '/api/v2/session/';
  const href = destination(operation, 'GET', path, token);
  const { data } = await follow<T>({ href, method: 'GET' }, visit.signal, undefined, publicRead);

  if (!data) throw Error('Missing entry');

  const envelope = record(data);

  if (
    publicRead &&
    (Object.keys(record(envelope._links)).length ||
      Object.keys(record(envelope._actions)).length ||
      '_items' in envelope)
  ) {
    throw Error('Unexpected public controls');
  }

  return data;
}

export async function navigate<T>(operation: string, visit: Visit = {}): Promise<T> {
  if (operation === 'v2_session') return beginSession(() => entry<T>(operation, visit));

  if (operation === 'v2_public_tasting') return entry<T>(operation, visit);

  if (
    [
      'v2_delete_session',
      'v2_delete_account',
      'v2_purge',
      'v2_dismiss_notice',
      'v2_delete_membership_plan',
    ].includes(operation)
  ) {
    throw Error('Expected a command');
  }

  const { context, csrf } = await observation(visit.from);
  const selected = target(operation, visit, context);
  const { data, headers } = await follow<T>(selected, visit.signal, csrf);
  await confirmOwner(context);

  if (!data) throw Error('Expected a representation');

  const envelope = record(data);

  if (['v2_teas', 'v2_trash', 'v2_timeline'].includes(operation)) inspectPage(envelope, headers);

  if (operation === 'v2_membership_invitations') inspectInvitationPage(envelope, headers);

  const tag = headers.get('etag');
  const recordId =
    operation === 'v2_replace_membership_grant'
      ? record(envelope.data).id
      : (visit.id ??
        (['v2_create_tea', 'v2_create_membership_grant'].includes(operation)
          ? record(envelope.data).id
          : operation === 'v2_create_membership_plan'
            ? record(envelope.data).key
            : undefined));

  if (
    operation === 'v2_replace_membership_grant' &&
    record(envelope.data).identity !== record(context.controls.data).identity
  ) {
    throw Error('Unexpected grant owner');
  }

  const adminInvitation = [
    'v2_membership_invitation',
    'v2_revoke_membership_invitation',
    'v2_resend_membership_invitation',
  ].includes(operation);
  const adminGrant = [
    'v2_create_membership_grant',
    'v2_membership_grant',
    'v2_revoke_membership_grant',
    'v2_replace_membership_grant',
  ].includes(operation);
  const adminPlan = [
    'v2_membership_plan',
    'v2_update_membership_plan',
    'v2_create_membership_plan',
  ].includes(operation);

  if (adminInvitation) {
    if (
      typeof recordId !== 'string' ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(recordId) ||
      record(envelope.data).id !== recordId
    ) {
      throw Error('Unexpected invitation');
    }
  } else if (adminGrant || adminPlan) {
    const valid =
      typeof recordId === 'string' &&
      (adminGrant
        ? /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(recordId)
        : /^[A-Za-z0-9_-]{1,50}$/.test(recordId));

    if (!valid || record(envelope.data)[adminGrant ? 'id' : 'key'] !== recordId) {
      throw Error('Unexpected membership record');
    }
  } else {
    if (
      recordId !== undefined &&
      (typeof recordId !== 'number' || !Number.isSafeInteger(recordId) || recordId < 1)
    ) {
      throw Error('Invalid record ID');
    }

    if (
      recordId !== undefined &&
      !['v2_state', 'v2_set_state', 'v2_sharing', 'v2_update_sharing'].includes(operation) &&
      record(envelope.data).id !== recordId
    ) {
      throw Error('Unexpected record');
    }
  }

  published(context, data, { operation, href: selected.href, tag, subject: recordId });
  return data;
}

export async function command(
  operation:
    | 'v2_dismiss_notice'
    | 'v2_purge'
    | 'v2_delete_session'
    | 'v2_delete_account'
    | 'v2_delete_membership_plan',
  visit: Visit,
): Promise<void> {
  const { context, csrf } = await observation(visit.from);
  const selected = target(operation, visit, context);
  const { data } = await follow(selected, visit.signal, csrf);
  const ended = operation === 'v2_delete_session' || operation === 'v2_delete_account';
  await confirmOwner(context, ended);

  if (data !== undefined) throw Error('Expected no content');

  if (ended) resetDiscovery();
}
