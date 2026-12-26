import { checkResponse } from '@/shared/http/validation/dispatch';

export class Failure extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? 'GET' : 'POST',
  revision?: string,
): Promise<T | undefined> {
  const token = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] || '';
  const res = await fetch('/api/v1/' + path, {
    method,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': token,
      ...(revision ? { 'X-Share-Revision': revision } : {}),
    },
    body: JSON.stringify(body),
  });

  const key = {
    method,
    path: '/api/v1/' + path,
    status: res.status,
    media: res.headers.get('content-type'),
  };

  if (res.status === 204) {
    checkResponse(key, undefined);
    return;
  }

  const text = await res.text();
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    checkResponse(key, undefined, undefined, text ? 'invalid-json' : 'missing-body');

    if (!res.ok) throw new Failure(res.status, res.statusText);

    throw new SyntaxError('Invalid JSON response');
  }

  checkResponse(key, data);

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
  revision?: string,
): Promise<T> {
  const data = await request<T>(path, body, method, revision);

  if (data === undefined) throw new Failure(204, 'Expected response data');

  return data;
}

export async function sendRequest(path: string, body?: unknown, method?: string): Promise<void> {
  await request(path, body, method);
}
