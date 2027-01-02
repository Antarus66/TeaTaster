import { strict as assert } from 'node:assert';

export const root = '/api/v2/';
export const link = (href) => ({ href });
export const self = (path) => ({ self: link(path) });

export function action(href, method, input, values = {}, validator) {
  const patch = method === 'PATCH';
  const type =
    input === 'sign-in'
      ? 'application/x-www-form-urlencoded'
      : method === 'DELETE'
        ? 'none'
        : 'application/json';
  return {
    href,
    method,
    input,
    type,
    values,
    requires: patch ? ['csrf', 'if-match'] : ['csrf'],
    ...(patch && { validator: validator ?? 'self' }),
  };
}

export function envelope(value, links, actions = {}, items) {
  assert.deepEqual(value, {
    data: value.data,
    _links: links,
    _actions: actions,
    ...(items && { _items: items }),
  });
  return value.data;
}

export function session(value, user) {
  const wheel = {
    'current-wheel': link(root + 'wheels/current/'),
    wheel: link(root + 'wheels/{id}/'),
  };
  const links = user
    ? {
        ...wheel,
        terms: link(root + 'account/terms/'),
        account: link(root + 'account/'),
        membership: link(root + 'membership/'),
        ...(user.role === 'admin' && {
          'membership-plans': link(root + 'admin/memberships/plans/'),
          'membership-matrix': link(root + 'admin/memberships/matrix/'),
          'membership-grants': link(root + 'admin/memberships/grants/'),
          'membership-invitations': link(root + 'admin/memberships/invitations/'),
        }),
        'tea-types': link(root + 'tea-types/'),
        teas: link(root + 'teas/{?archived}'),
        timeline: link(root + 'tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
        tasting: link(root + 'tastings/{id}/'),
        trash: link(root + 'trash/'),
      }
    : wheel;
  const actions = user
    ? {
        'sign-out': action(root + 'session/', 'DELETE', 'sign-out'),
        'create-tea': action(root + 'teas/', 'POST', 'create-tea'),
        'save-tasting': action(root + 'tastings/', 'POST', 'save-tasting'),
      }
    : Object.fromEntries(
        ['github', 'facebook', 'google'].map((provider) => [
          'sign-in-' + provider,
          action('/accounts/' + provider + '/login/', 'POST', 'sign-in'),
        ]),
      );
  const data = envelope(value, links, actions);
  assert.deepEqual(data.user, user);
  assert.ok(data.csrf);
  return data;
}

export function teaControls(tea, tag = 'self') {
  const href = root + 'teas/' + tea.id + '/';
  const relation = tea.archived_at ? 'reactivate' : 'archive';
  return {
    _links: self(href),
    _actions: {
      'edit-tea': action(href, 'PATCH', 'edit-tea', {}, tag),
      [relation]: action(href, 'PATCH', relation, { archive: !tea.archived_at }, tag),
    },
  };
}

export function teaPage(page, query) {
  const path = root + 'teas/';
  const links = self(path + query);
  const items = {};

  if (page.data.data.next) {
    const href = page.data._links.next.href;
    assert.equal(page.link, '<' + href + '>; rel="next"');
    assert.ok(href.startsWith(path + '?'));
    const params = new URLSearchParams(href.slice(path.length + 1));
    assert.deepEqual(
      [...params],
      [
        ['archived', 'false'],
        ['cursor', page.data.data.next],
      ],
    );
    links.next = link(href);
  } else {
    assert.equal(page.link, null);
  }

  for (const tea of page.data.data.results) {
    const tag = page.data._items[tea.id]._actions['edit-tea'].validator;
    assert.match(tag, /^"[a-f0-9]{64}"$/);
    items[tea.id] = teaControls(tea, tag);
  }

  return envelope(page.data, links, {}, items);
}

export function stateControls(path, trashed, tag = 'self') {
  const relation = trashed ? 'restore' : 'move-to-trash';
  return {
    [relation]: action(path, 'PATCH', relation, { state: trashed ? 'active' : 'trashed' }, tag),
  };
}

export function detail(value, id, wheel, tag) {
  const href = root + 'tastings/' + id + '/';
  return envelope(
    value,
    {
      ...self(href),
      wheel: link(root + 'wheels/' + wheel + '/'),
      sharing: link(href + 'sharing/'),
      state: link(href + 'state/'),
    },
    {
      'edit-metadata': action(href, 'PATCH', 'edit-metadata'),
      ...stateControls(href + 'state/', false, tag),
    },
  );
}
