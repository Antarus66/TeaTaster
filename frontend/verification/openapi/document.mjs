import { isDeepStrictEqual } from 'node:util';

export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  }

  return value;
}

export function pointer(doc, ref) {
  if (typeof ref !== 'string' || !ref.startsWith('#/')) {
    throw Error('External or invalid reference');
  }

  return ref
    .slice(2)
    .split('/')
    .reduce((value, segment) => {
      const key = decodeURIComponent(segment).replaceAll('~1', '/').replaceAll('~0', '~');

      if (!value || !Object.hasOwn(value, key)) throw Error('Unresolved local reference');

      return value[key];
    }, doc);
}

function checkReferences(doc, value = doc, path = '#') {
  if (!value || typeof value !== 'object') return;

  if (Object.hasOwn(value, '$ref')) {
    try {
      pointer(doc, value.$ref);
    } catch (error) {
      throw Error(error.message + ' at ' + path);
    }
  }

  for (const [key, child] of Object.entries(value)) {
    checkReferences(doc, child, path + '/' + key);
  }
}

function nonempty(value) {
  return (
    value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > 0
  );
}

export function review(source) {
  if (
    source?.info?.title !== 'Tea Taster' ||
    !/^3\.0\.\d+$/.test(source.openapi) ||
    !nonempty(source.paths) ||
    !nonempty(source.components?.schemas)
  ) {
    throw Error('Expected the Tea Taster OpenAPI 3.0 document, paths and component schemas');
  }

  const doc = canonical(source);
  checkReferences(doc);
  // accounts/serializers.py requires user even for guests. Retire only when both generators
  // accept an explicit null and the member, missing-user and invalid-account controls still pass.
  const session = doc.components.schemas.Session;
  const account = { $ref: '#/components/schemas/Account' };

  if (
    !isDeepStrictEqual(session?.properties?.user, { allOf: [account], nullable: true }) ||
    !['user', 'csrf'].every((field) => session.required?.includes(field))
  ) {
    throw Error(
      'Review obsolete or widened compatibility rule at #/components/schemas/Session/properties/user',
    );
  }

  session.properties.user = { anyOf: [account, { type: 'null' }] };

  // Only the timeline drawing can be explicitly unavailable. Keep its key required.
  // Remove when both compilers support nullable allOf references directly.
  const face = doc.components.schemas.ProfileFace;

  if (face || doc.paths['/api/v2/tastings/']?.get) {
    const drawing = { $ref: '#/components/schemas/ProfileDrawing' };

    if (
      !isDeepStrictEqual(face?.properties?.drawing, { allOf: [drawing], nullable: true }) ||
      !face.required?.includes('drawing')
    ) {
      throw Error(
        'Review compatibility rule at #/components/schemas/ProfileFace/properties/drawing',
      );
    }

    face.properties.drawing = { anyOf: [drawing, { type: 'null' }] };
  }

  return doc;
}

export async function fetchSchema(port = '8080', request = fetch, timeout = 10000) {
  if (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535) {
    throw Error('Set TEA_SCHEMA_PORT to a loopback port between 1 and 65535');
  }

  let response;
  try {
    response = await request('http://127.0.0.1:' + port + '/api/v1/schema/?format=json', {
      headers: { Accept: 'application/vnd.oai.openapi+json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(timeout),
    });
  } catch {
    throw Error(
      'Schema fetch unavailable or timed out. Start the development gateway and check TEA_SCHEMA_PORT',
    );
  }

  if (response.status !== 200) {
    throw Error(
      'Schema fetch HTTP ' + response.status + '. Check gateway routing, access and DEBUG',
    );
  }

  if (
    !/^application\/(?:[\w.+-]+\+)?json$/i.test(
      response.headers.get('content-type')?.split(';')[0].trim(),
    )
  ) {
    throw Error('Schema fetch expected JSON. Check DEBUG and gateway routing');
  }

  try {
    return await response.json();
  } catch {
    throw Error('Schema fetch malformed or incomplete JSON. Check the development gateway');
  }
}
