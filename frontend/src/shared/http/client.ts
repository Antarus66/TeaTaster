import { checkResponse } from '@/shared/http/validation/dispatch';

export class Failure extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export type ResponseMetadata = { status: number; headers: Headers };
export type ResponseObserver = (response: ResponseMetadata) => void;
type RequestOptions = {
  onResponse?: ResponseObserver;
  ifMatch?: string;
  revision?: string;
};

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
): Promise<T | undefined> {
  const { ifMatch, revision, onResponse } =
    typeof options === 'string' ? { revision: options } : options;

  if (ifMatch !== undefined && revision !== undefined) throw new Error('Ambiguous version');

  const token = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] || '';
  const res = await fetch('/api/v1/' + path, {
    method,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': token,
      ...(revision ? { 'X-Share-Revision': revision } : {}),
      ...(ifMatch !== undefined ? { 'If-Match': strongETag(ifMatch) } : {}),
    },
    body: JSON.stringify(body),
  });

  return readResponse<T>(res, path, method, onResponse);
}

async function readResponse<T>(
  res: Response,
  path: string,
  method: string,
  onResponse?: ResponseObserver,
): Promise<T | undefined> {
  const key = {
    method,
    path: '/api/v1/' + path,
    status: res.status,
    media: res.headers.get('content-type'),
  };
  const metadata = { status: res.status, headers: res.headers };

  if (res.status === 204) {
    checkResponse(key, undefined);
    onResponse?.(metadata);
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
      throw new Failure(res.status, res.statusText);
    }

    throw new SyntaxError('Invalid JSON response');
  }

  checkResponse(key, data);
  onResponse?.(metadata);

  if (!res.ok) {
    const detail = data && typeof data === 'object' && 'detail' in data ? data.detail : null;
    throw new Failure(
      res.status,
      typeof detail === 'string' && detail ? detail : JSON.stringify(data),
    );
  }

  // The caller supplies T. Dispatch validates the actual operation before this boundary.
  return data as T;
}

export async function api<T>(
  path: string,
  body?: unknown,
  method?: string,
  options?: RequestOptions | string,
): Promise<T> {
  const data = await request<T>(path, body, method, options);

  if (data === undefined) throw new Failure(204, 'Expected response data');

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
