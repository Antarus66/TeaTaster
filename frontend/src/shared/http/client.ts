import { Failure, responseFailure } from '@/shared/http/failure';
import { checkResponse } from '@/shared/http/validation/dispatch';

export { Failure };

export type ResponseMetadata = { status: number; headers: Headers };
export type ResponseObserver = (response: ResponseMetadata) => void;
type RequestOptions = {
  onResponse?: ResponseObserver;
  ifMatch?: string;
  signal?: AbortSignal;
} & ({ version?: 'v1'; revision?: string } | { version: 'v2'; revision?: never });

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
  options: RequestOptions | string = {},
) {
  const {
    version = 'v1',
    ifMatch,
    revision,
    onResponse,
    signal,
  } = typeof options === 'string' ? { revision: options } : options;

  if (revision !== undefined && (ifMatch !== undefined || version === 'v2')) {
    throw new Error('Unsupported share revision');
  }

  const url = apiPath(version, path);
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
      ...(revision ? { 'X-Share-Revision': revision } : {}),
      ...(ifMatch !== undefined ? { 'If-Match': strongETag(ifMatch) } : {}),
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
  onResponse?.(metadata);

  if (!res.ok) throw responseFailure(res, version, data);

  // The caller supplies T. Dispatch validates the actual operation before this boundary.
  return data as T;
}

export async function api<T>(
  path: string,
  body?: unknown,
  method?: string,
  options?: RequestOptions | string,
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
