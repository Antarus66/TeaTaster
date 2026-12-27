import { isDeepStrictEqual } from 'node:util';
import { pointer } from '#verification/openapi/document.mjs';

const readiness = '/api/v1/ready/';
const methods = ['get', 'head', 'post', 'patch', 'delete', 'put', 'options', 'trace'];
export const key = (row) => [row.method, row.path, row.status, row.media ?? '-'].join(' ');

function resolve(doc, object) {
  const seen = new Set();

  while (object?.$ref) {
    if (seen.has(object)) throw Error('Cyclic response reference');

    seen.add(object);
    object = pointer(doc, object.$ref);
  }

  return object;
}

function checkRoute(routes, path, method) {
  const parts = path.split('/');
  const dynamic = (part) => /^\{[^{}]+\}$/.test(part);

  if (
    (path === readiness && method !== 'GET') ||
    parts.some((part) => /[{}]/.test(part) && !dynamic(part))
  ) {
    throw Error('Unsupported route ' + path);
  }

  for (const route of routes) {
    if (route.method !== method || route.parts.length !== parts.length) continue;

    const overlaps = parts.every(
      (part, i) => part === route.parts[i] || dynamic(part) || dynamic(route.parts[i]),
    );
    const moreLiteral = parts.some((part, i) => !dynamic(part) && dynamic(route.parts[i]));
    const lessLiteral = parts.some((part, i) => dynamic(part) && !dynamic(route.parts[i]));

    if (overlaps && moreLiteral === lessLiteral) {
      throw Error('Ambiguous routes ' + route.path + ' and ' + path);
    }
  }

  routes.push({ path, method, parts });
}

// Shared dispatch identity is opt-in. Registered aliases must implement
// exactly the same method, parameters, bodies and responses as their source.
function bindings(doc) {
  const identities = new Map();
  const names = new Map();

  for (const [path, entry] of Object.entries(doc.paths)) {
    if (path === readiness) continue;

    if (!path.startsWith('/api/v2/')) throw Error('Unsupported route ' + path);

    const route = resolve(doc, entry);

    for (const method of methods) {
      const current = route[method];

      if (!current) continue;

      const { operationId: id, 'x-tea-operation': alias, ...definition } = current;

      if (!id || identities.has(id)) throw Error('Missing or repeated operation identity');

      const signature = { method, parameters: route.parameters, definition };
      identities.set(id, { signature, alias });
      names.set(current, alias ?? id);
    }
  }

  for (const { signature, alias } of identities.values()) {
    if (alias === undefined) continue;

    const source = identities.get(alias);

    if (source?.alias !== undefined || !isDeepStrictEqual(source?.signature, signature)) {
      throw Error('Unmatched operation alias');
    }
  }

  return names;
}

function responses(doc) {
  const operations = bindings(doc);
  const routes = [];
  const rows = [];

  for (const [path, item] of Object.entries(doc.paths)) {
    const definition = resolve(doc, item);

    for (const verb of methods) {
      const op = definition[verb];

      if (!op) continue;

      const method = verb.toUpperCase();
      checkRoute(routes, path, method);

      if (!Object.keys(op.responses ?? {}).length) {
        throw Error('No responses for ' + method + ' ' + path);
      }

      for (const [status, ref] of Object.entries(op.responses)) {
        const response = resolve(doc, ref);
        const row = {
          method,
          path,
          status,
          ...(operations.has(op) && { operation: operations.get(op) }),
        };

        if (!/^(?:[1-5](?:\d\d|XX)|default)$/.test(status)) {
          throw Error('Invalid status ' + key(row));
        }

        if (!Object.keys(response.content ?? {}).length) {
          if (status !== '204') {
            throw Error('Missing body schema ' + key(row));
          }

          rows.push({ ...row, media: null, schema: null });
          continue;
        }

        for (const [type, body] of Object.entries(response.content)) {
          const media = type.toLowerCase();

          if (
            status === '204' ||
            !/^application\/(?:[\w.+-]+\+)?json$/.test(media) ||
            !body.schema
          ) {
            throw Error('Unsupported representation ' + key({ ...row, media }));
          }

          rows.push({ ...row, media, schema: body.schema });
        }
      }
    }
  }

  if (!rows.length) throw Error('Missing operations');

  return rows;
}

function inspect(schema, doc, at, seen, issue) {
  if (schema.$ref) {
    if (!seen.has(schema.$ref)) {
      seen.add(schema.$ref);
      inspect(pointer(doc, schema.$ref), doc, schema.$ref, seen, issue);
    }

    return;
  }

  const compositions = ['allOf', 'oneOf', 'anyOf'];

  if (
    (!schema.type && !schema.enum && !compositions.some((k) => schema[k]?.length)) ||
    (schema.type === 'array' && !schema.items) ||
    (schema.type === 'object' && !schema.properties && !schema.additionalProperties) ||
    schema.additionalProperties === true
  ) {
    issue(at, schema);
  }

  for (const [name, value] of Object.entries(schema.properties ?? {})) {
    inspect(value, doc, at + '/properties/' + name, seen, issue);
  }

  for (const name of ['items', 'additionalProperties', 'not']) {
    if (typeof schema[name] === 'object') inspect(schema[name], doc, at + '/' + name, seen, issue);
  }

  for (const name of compositions) {
    schema[name]?.forEach((value, i) =>
      inspect(value, doc, at + '/' + name + '/' + i, seen, issue),
    );
  }
}

export function inventory(doc) {
  const rows = responses(doc);

  for (const row of rows) {
    if (!row.schema) continue;

    inspect(row.schema, doc, 'response', new Set(), (at) => {
      throw Error('Unreviewed schema gap ' + key(row) + ' ' + at);
    });
  }

  return rows;
}

export function compare(rows, emitted) {
  const expected = rows.map(key).sort();
  const actual = emitted.map(key).sort();

  if (new Set(expected).size !== rows.length || !isDeepStrictEqual(expected, actual)) {
    throw Error(
      'Incomplete or ambiguous response inventory ' +
        expected.filter((k) => !actual.includes(k)).join(', '),
    );
  }

  const names = new Map(rows.map((row) => [key(row), row.operation]));

  for (const row of emitted) {
    if (names.get(key(row)) !== row.operation) throw Error('Changed operation identity');

    if (row.media ? row.validate !== 'function' : row.validate !== null) {
      throw Error('Missing or unexpected validator ' + key(row));
    }
  }
}

export function report(rows) {
  console.log(
    'Response inventory',
    new Set(rows.map((r) => r.method + ' ' + r.path)).size,
    'operations',
  );

  for (const row of rows) {
    console.log(key(row), row.media ? 'checked' : 'empty');
  }

  console.log('Session.user compatibility rule active');
}
