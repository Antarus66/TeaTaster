import { strict as assert } from 'node:assert';

import { resources } from '#verification/api/resources.mjs';

// Never publish concrete routes or header values. The reporter catches assertion
// failures and identifies the case by its reviewed name only.
export function checkResponse(expected, response) {
  const { headers, status } = response;
  const media = headers.get('content-type')?.split(';')[0].trim().toLowerCase() ?? null;
  assert.equal(status, expected.status);
  assert.equal(media, expected.media);

  if (/^\/api\/v1\/(teas|tastings|trash|session|public|wheels)\//.test(expected.path)) {
    assert.match(headers.get('cache-control'), /\bno-store\b/);
  }

  if (expected.path.startsWith('/api/v2/')) {
    assert.match(headers.get('cache-control'), /\bno-store\b/);
    const vary = methods(headers, 'vary');
    assert.ok(vary.has('Cookie') && vary.has('Accept'));
  }

  if (expected.path === '/api/v1/session/') {
    assert.match(headers.get('vary'), /\bCookie\b/i);
  }

  const teaCreated = status === 201 && expected.path === '/api/v2/teas/';

  if (
    teaCreated ||
    (status === 200 &&
      (expected.path.endsWith('/share/') ||
        /^\/api\/v2\/(teas|tastings)\/\{id\}\/(sharing\/|state\/)?$/.test(expected.path)) &&
      expected.method !== 'OPTIONS')
  ) {
    if (expected.path.startsWith('/api/v2/')) {
      assert.match(headers.get('cache-control'), /\bno-transform\b/);
      assert.equal(headers.has('content-encoding'), false);

      if (!teaCreated) {
        assert.deepEqual(methods(headers, 'accept-patch'), new Set(['application/json']));
      }
    }

    assert.match(headers.get('etag'), /^"[\x21\x23-\x7e\x80-\xff]+"$/);
  } else {
    assert.equal(headers.has('etag'), false);
  }

  if (status !== 201 && status !== 301) {
    assert.equal(headers.has('location'), false);
  }
}

function methods(headers, field) {
  return new Set((headers.get(field) ?? '').split(',').map((item) => item.trim()));
}

export async function inspectProtocol(session, expected, path, { anonymous, etag, accept }) {
  const { method, name } = expected;
  const token = session.document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1];
  const headers = method === 'PUT' ? { 'X-CSRFToken': token } : {};

  if (accept) headers.Accept = accept;

  const response = await session.send(path, { method, headers }, anonymous);
  checkResponse(expected, response);
  const allow = methods(response.headers, 'allow');
  const body = await response.text();

  if (method === 'HEAD') {
    assert.equal(body, '');
    assert.ok(allow.has('HEAD') && allow.has('GET'));

    if (etag) assert.equal(response.headers.get('etag'), etag);

    return;
  }

  if (method === 'GET') {
    if (name === 'slash') {
      assert.equal(response.headers.get('location'), '/api/v1/session/');
      return;
    }

    assert.match(body, /\/api\/v1\/schema\//);
    assert.match(body, name === 'swagger' ? /SwaggerUIBundle/ : /redoc/i);
    return;
  }

  const allowed = name.startsWith('resource-')
    ? Object.values(resources)
        .filter(([, path]) => expected.path === '/api/v2/' + path)
        .map(([method]) => method)
    : ['GET'];
  allowed.push('OPTIONS');

  if (allowed.includes('GET')) allowed.push('HEAD');

  if (
    !name.startsWith('resource-') &&
    name !== 'sessionOptions' &&
    !expected.path.startsWith('/api/v2/wheels/')
  ) {
    allowed.push('PATCH');
  }

  if (name === 'grantOptions') allowed.push('POST', 'DELETE');

  assert.deepEqual(allow, new Set(allowed));

  if (allow.has('PATCH')) {
    assert.deepEqual(
      methods(response.headers, 'accept-patch'),
      new Set(
        name === 'grantOptions' || name.startsWith('resource-')
          ? ['application/json']
          : ['application/json', 'application/x-www-form-urlencoded', 'multipart/form-data'],
      ),
    );
  } else {
    assert.equal(response.headers.has('accept-patch'), false);
  }

  if (method === 'PUT' && expected.path.startsWith('/api/v2/')) {
    assert.equal(JSON.parse(body).status, 405);
    assert.equal(JSON.parse(body).type, 'urn:tea-taster:problem:method-not-allowed');
  } else if (method === 'PUT') {
    assert.match(JSON.parse(body).detail, /not allowed/);
  }
}
