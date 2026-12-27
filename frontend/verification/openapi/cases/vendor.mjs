import { offered } from '#verification/openapi/cases/controls.mjs';

export const vendorMedia = 'application/vnd.tea-taster+json';

function validEnvelopes(row) {
  const valid = row.valid.map((data) => ({ data, ...offered(row, data) }));

  // A replay can still return a receipt for a result that is no longer available.
  if (row.method === 'POST' && row.path === '/api/v2/tastings/' && row.status === '200') {
    valid.push({ data: row.valid[0], _links: {}, _actions: {} });
  }

  if (row.path === '/api/v2/account/') {
    const { data, _links, _actions } = valid[0];
    valid.push({
      data,
      _links: { ..._links, 'export-account': { href: '/api/v2/account/export/' } },
      _actions: { 'verify-delete': _actions['verify-delete'] },
    });
    valid.push({
      data,
      _links,
      _actions: {
        'verify-export': _actions['verify-export'],
        'delete-account': {
          href: row.path,
          method: 'DELETE',
          type: 'application/json',
          input: 'delete-account',
          requires: ['csrf'],
          values: { confirmation: 'a'.repeat(64) },
        },
      },
    });
  }

  return valid;
}

function controlFailures(envelope, report) {
  function change(keys, value) {
    const invalid = structuredClone(envelope);
    const parent = keys.slice(0, -1).reduce((object, key) => object[key], invalid);
    parent[keys.at(-1)] = value;
    report(invalid, '/' + keys.join('/'));
  }

  function inspect({ _links, _actions }, prefix) {
    for (const relation of Object.keys(_links)) {
      change([...prefix, '_links', relation, 'href'], '');
    }

    for (const [relation, action] of Object.entries(_actions)) {
      const field = (name, value) => change([...prefix, '_actions', relation, name], value);
      field('href', '');
      field('method', 'GET');
      field('input', 'unexpected');
      field('type', 'text/plain');
      field('requires', []);

      if (action.validator) field('validator', false);

      for (const [key, value] of Object.entries(action.values)) {
        const opposite =
          typeof value === 'boolean' ? !value : value === 'active' ? 'trashed' : 'active';
        change([...prefix, '_actions', relation, 'values', key], opposite);
      }
    }
  }

  inspect(envelope, []);

  for (const [id, item] of Object.entries(envelope._items ?? {})) {
    inspect(item, ['_items', id]);
  }
}

function vendorCase(row) {
  const { method, path, status } = row;
  const valid = validEnvelopes(row);
  const invalid = [];
  const invalidPaths = [];

  function report(value, pointer) {
    invalid.push(value);
    invalidPaths.push(pointer);
  }

  const [first] = valid;

  for (const [index, data] of row.invalid.entries()) {
    // Keep the surrounding controls consistent with the affected variant.
    const variant =
      data.user || data.enabled === true || (data.results?.length && !first.data.results.length);
    const source = variant && valid.length > 1 ? valid[1] : first;
    report({ ...source, data }, '/data' + row.invalidPaths[index]);
  }

  for (const key of ['data', '_links', '_actions', ...('_items' in first ? ['_items'] : [])]) {
    const missing = { ...first };
    delete missing[key];
    report(missing, '/' + key);
  }

  if (!('_items' in first)) report({ ...first, _items: {} }, '/_items');

  if (path === '/api/v2/session/') {
    const guest = valid.find(({ data }) => data.user === null);
    valid.push({ ...guest, _links: { ...guest._links, help: { href: '/help/' } } });
    report({ ...guest, _links: { ...guest._links, trash: { href: '/api/v2/trash/' } } }, '/_links');
  }

  if (path === '/api/v2/public/tastings/{token}/') {
    report({ ...first, _links: { self: { href: path } } }, '/_links/self');
    report({ ...first, _actions: { 'edit-metadata': {} } }, '/_actions/edit-metadata');
  }

  for (const envelope of valid) controlFailures(envelope, report);

  return { method, path, status, media: vendorMedia, valid, invalid, invalidPaths };
}

export function vendorCases(resources) {
  return resources.filter((row) => row.media === 'application/json').map(vendorCase);
}
