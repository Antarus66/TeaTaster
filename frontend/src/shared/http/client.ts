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

  if (!res.ok) {
    const data = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Failure(res.status, data.detail || JSON.stringify(data));
  }

  return res.status === 204 ? undefined : res.json();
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
