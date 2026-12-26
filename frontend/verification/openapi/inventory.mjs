import { isDeepStrictEqual } from 'node:util';
import { pointer } from '#verification/openapi/document.mjs';

const methods = ['get', 'head', 'post', 'patch', 'delete', 'put', 'options', 'trace'];
const share = '/api/v1/tastings/{id}/share/';
const emptyConflict = { description: 'No response body' };
const knownGaps = new Map([
  // sharing/views.py emits detail on stale mutations. Retire each rule with a documented
  // response and a matching stale-revision gateway test. Never count the JSON as validated.
  ...['POST', 'PATCH', 'DELETE'].map((method) => [method + ' ' + share + ' 409', emptyConflict]),
  // tastings/views.py rejects conflicting replays. Replace with a documented replay error test.
  ['POST /api/v1/tastings/ 409', undefined],
]);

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

  if (!path.startsWith('/api/v1/') || parts.some((part) => /[{}]/.test(part) && !dynamic(part))) {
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

function responses(doc) {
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
        const row = { method, path, status };

        if (!/^(?:[1-5](?:\d\d|XX)|default)$/.test(status)) {
          throw Error('Invalid status ' + key(row));
        }

        if (!Object.keys(response.content ?? {}).length) {
          if (status !== '204' && !knownGaps.has(method + ' ' + path + ' ' + status)) {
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

// Only the named properties in these exact responses are allowed to remain unconstrained.
// Wheel readers require a separate tree check. Trash errors must still reject with HTTP 400.
const partial = new Map([
  ...[
    'GET /api/v1/wheels/current/ 200',
    'GET /api/v1/wheels/{id}/ 200',
    'GET /api/v1/tastings/{id}/ 200',
    'PATCH /api/v1/tastings/{id}/ 200',
  ].map((op) => [op + ' application/json', '#/components/schemas/Wheel/properties/root']),
  [
    'GET /api/v1/public/tastings/{token}/ 200 application/json',
    '#/components/schemas/PublicWheel/properties/root',
  ],
  ['POST /api/v1/trash/empty/ 400 application/json', 'response/additionalProperties'],
]);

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
  const uncovered = new Map(partial);

  for (const [id, shape] of knownGaps) {
    const [method, path, status] = id.split(' ');
    const responses = doc.paths[path]?.[method.toLowerCase()]?.responses;

    if (!responses || !isDeepStrictEqual(responses[status], shape)) {
      throw Error('Review stale conflict rule ' + id);
    }
  }

  for (const row of rows) {
    if (!row.schema) continue;

    inspect(row.schema, doc, 'response', new Set(), (at, value) => {
      if (uncovered.get(key(row)) !== at || !isDeepStrictEqual(value, {})) {
        throw Error('Unreviewed schema gap ' + key(row) + ' ' + at);
      }

      uncovered.delete(key(row));
    });
  }

  if (uncovered.size) throw Error('Review stale partial rules ' + [...uncovered.keys()].join(', '));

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

  for (const row of emitted) {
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
    const coverage =
      partial.get(key(row)) ?? (row.media ? 'checked' : row.status === '204' ? 'empty' : 'gap');
    console.log(key(row), coverage);
  }

  console.log('POST /api/v1/tastings/ 409 application/json gap (undocumented)');
  console.log('Session.user compatibility rule active');
}
