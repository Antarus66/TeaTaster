const { STATUS_CODES } = require('node:http');
const { negotiated, vendor, endpoint } = require('#browser/shared/api/protocol.js');

const href = (path) => ({ href: endpoint(path) });

function action(path, input, method = 'POST', values = {}, validator) {
  return {
    ...href(path),
    method,
    type: method === 'DELETE' ? 'none' : 'application/json',
    input,
    values,
    requires: validator ? ['csrf', 'if-match'] : ['csrf'],
    validator,
  };
}

function sessionControls(user) {
  const versions = {
    'current-wheel': href('wheels/current/'),
    wheel: href('wheels/{id}/'),
  };

  if (!user) {
    const providers = ['google', 'facebook', 'github'].map((name) => [
      'sign-in-' + name,
      {
        ...action('', 'sign-in'),
        href: '/accounts/' + name + '/login/',
        type: 'application/x-www-form-urlencoded',
      },
    ]);
    return { _links: versions, _actions: Object.fromEntries(providers) };
  }

  return {
    _links: {
      ...versions,
      'tea-types': href('tea-types/'),
      teas: href('teas/{?archived}'),
      timeline: href('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
      tasting: href('tastings/{id}/'),
      trash: href('trash/'),
    },
    _actions: {
      'sign-out': action('session/', 'sign-out', 'DELETE'),
      'create-tea': action('teas/', 'create-tea'),
      'save-tasting': action('tastings/', 'save-tasting'),
    },
  };
}

function rowControls(path, row) {
  const state = 'tastings/' + row.id + '/state/';
  const proof = '"row-' + row.id + '"';

  if (path === 'trash/') {
    return {
      _links: { state: href(state) },
      _actions: { restore: action(state, 'restore', 'PATCH', { state: 'active' }, proof) },
    };
  }

  if (path === 'tastings/') {
    return { _links: { review: href('tastings/' + row.id + '/') }, _actions: {} };
  }

  const target = 'teas/' + row.id + '/';
  const archive = row.archived_at === null;
  const name = archive ? 'archive' : 'reactivate';
  return {
    _links: { self: href(target) },
    _actions: {
      'edit-tea': action(target, 'edit-tea', 'PATCH', {}, proof),
      [name]: action(target, name, 'PATCH', { archive }, proof),
    },
  };
}

function pageControls(url, path, data, headers) {
  const links = { self: { href: url.pathname + url.search } };
  const actions = {};
  const navigation = [];

  function add(relation, key, value) {
    const params = new URLSearchParams(url.search);
    params.set(key, String(value));
    const target = url.pathname + '?' + params;
    links[relation] = { href: target };
    navigation.push('<' + target + '>; rel="' + relation + '"');
  }

  if (path === 'tastings/') {
    const page = Number(url.searchParams.get('page') ?? 1);

    if (page > 1) add('prev', 'page', page - 1);

    if (page * 20 < data.total) add('next', 'page', page + 1);
  } else if (data.next) {
    add('next', 'cursor', data.next);
  }

  if (navigation.length) headers.Link = navigation.join(', ');

  if (path === 'trash/' && data.results.length) actions.purge = action('trash/purges/', 'purge');

  const items = data.results.map((row) => [row.id, rowControls(path, row)]);
  return { _links: links, _actions: actions, _items: Object.fromEntries(items) };
}

function controls(url, data, headers) {
  const path = url.pathname.slice(endpoint('').length);

  if (path === 'session/') {
    headers['Set-Cookie'] = 'csrftoken=' + data.csrf + '; Path=/; SameSite=Lax';
    return sessionControls(data.user);
  }

  if (path === 'wheels/current/' || path === 'wheels/' + data.id + '/') {
    return { _links: { self: href('wheels/' + data.id + '/') }, _actions: {} };
  }

  if (path === 'tea-types/') return { _links: { self: href(path) }, _actions: {} };

  if (['tastings/', 'teas/', 'trash/'].includes(path)) {
    return pageControls(url, path, data, headers);
  }

  throw Error('Unsupported synthetic resource');
}

function respond(route, data) {
  if (!negotiated) return route.fulfill({ json: data });

  const headers = { Vary: 'Accept, Cookie', 'Cache-Control': 'private, no-store' };
  const url = new URL(route.request().url());
  const body = JSON.stringify({ data, ...controls(url, data, headers) });
  return route.fulfill({ status: 200, headers, body, contentType: vendor });
}

function reject(route, status, detail) {
  if (!negotiated) return route.fulfill({ status, json: detail ? { detail } : {} });

  const code = {
    400: 'invalid-input',
    404: 'not-found',
    409: 'draft-conflict',
    429: 'too-many-requests',
    503: 'unavailable',
  }[status];
  const title = STATUS_CODES[status];
  const type = 'urn:tea-taster:problem:' + code;
  const body = JSON.stringify({ type, status, title, detail: detail ?? title });
  return route.fulfill({ status, body, contentType: 'application/problem+json' });
}

module.exports = { respond, reject };
