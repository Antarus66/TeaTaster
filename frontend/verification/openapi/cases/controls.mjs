const entry = '/api/v2/';
const session = entry + 'session/';
const teas = entry + 'teas/';
const timeline = entry + 'tastings/';
const tasting = timeline + '7/';
const state = tasting + 'state/';
const sharing = tasting + 'sharing/';
const trash = entry + 'trash/';
const wheel = entry + 'wheels/1/';
const version = '"reviewed-target"';

function link(href) {
  return { href };
}

function submit(href, input, type = 'application/json', method = 'POST') {
  return { href, method, type, input, values: {}, requires: ['csrf'] };
}

function patch(href, input, values = {}, validator = 'self') {
  return {
    ...submit(href, input, 'application/json', 'PATCH'),
    values,
    requires: ['csrf', 'if-match'],
    validator,
  };
}

function controls(_links = {}, _actions = {}) {
  return { _links, _actions };
}

function discovery(user, flags) {
  const versions = {
    'current-wheel': link(entry + 'wheels/current/'),
    wheel: link(entry + 'wheels/{id}/'),
  };

  if (!user) {
    const signIn = (provider) =>
      submit('/accounts/' + provider + '/login/', 'sign-in', 'application/x-www-form-urlencoded');
    const actions = {};

    for (const name of ['google', 'facebook', 'github']) {
      if (flags?.['auth_' + name] !== false) actions['sign-in-' + name] = signIn(name);
    }

    return controls(versions, actions);
  }

  return controls(
    {
      ...versions,
      terms: link(entry + 'account/terms/'),
      account: link(entry + 'account/'),
      membership: link(entry + 'membership/'),
      'tea-types': link(entry + 'tea-types/'),
      teas: link(teas + '{?archived}'),
      timeline: link(timeline + '{?aroma,end,name,page,producer,rating,start,type,zone}'),
      tasting: link(timeline + '{id}/'),
      trash: link(trash),
    },
    {
      'sign-out': submit(session, 'sign-out', 'none', 'DELETE'),
      'create-tea': submit(teas, 'create-tea'),
      'save-tasting': submit(timeline, 'save-tasting'),
    },
  );
}

function teaControls(tea, validator) {
  const href = teas + tea.id + '/';
  const archive = tea.archived_at === null;
  const action = archive ? 'archive' : 'reactivate';
  return controls(
    { self: link(href) },
    {
      'edit-tea': patch(href, 'edit-tea', {}, validator),
      [action]: patch(href, action, { archive }, validator),
    },
  );
}

function page(path, data) {
  const links = { self: link(path) };

  if (data.next) links.next = link(path + '?cursor=' + encodeURIComponent(data.next));

  const actions =
    path === trash && data.results.length ? { purge: submit(trash + 'purges/', 'purge') } : {};
  const items = {};

  for (const row of data.results) {
    if (path === teas) {
      items[row.id] = teaControls(row, version);
    } else if (path === timeline) {
      items[row.id] = controls({ review: link(timeline + row.id + '/') });
    } else {
      const href = timeline + row.id + '/state/';
      items[row.id] = controls(
        { state: link(href) },
        {
          restore: patch(href, 'restore', { state: 'active' }, version),
        },
      );
    }
  }

  return { ...controls(links, actions), _items: items };
}

function lifecycle(active) {
  if (active) {
    return controls(
      { self: link(state), review: link(tasting) },
      {
        'move-to-trash': patch(state, 'move-to-trash', { state: 'trashed' }),
      },
    );
  }

  return controls(
    { self: link(state) },
    {
      restore: patch(state, 'restore', { state: 'active' }),
    },
  );
}

function grant(enabled) {
  const self = link(sharing);

  if (enabled) {
    return controls(
      { self },
      {
        'disable-sharing': patch(sharing, 'sharing-enabled', { enabled: false }),
        'change-note-consent': patch(sharing, 'change-note-consent'),
      },
    );
  }

  return controls(
    { self },
    {
      'enable-sharing': patch(sharing, 'sharing-enabled', { enabled: true }),
    },
  );
}

// Product controls are deliberately authored independently of Django and the dispatcher.
export function offered({ path, method }, data) {
  const base = entry + 'admin/memberships/';
  const plans = base + 'plans/';
  const grants = base + 'grants/';
  const matrix = base + 'matrix/';
  const item = grants + data?.id + '/';
  const change = (href, input, method = 'PATCH') => ({ ...patch(href, input), method });

  if (path === entry + 'membership/' || path === base + 'members/') return controls();

  if (path === matrix) {
    return controls(
      { self: link(matrix) },
      { 'update-matrix': change(matrix, 'update-membership-matrix') },
    );
  }

  if (path === plans && method === 'GET') {
    return controls(
      { self: link(plans), matrix: link(matrix), plan: link(plans + '{key}/') },
      { 'create-plan': submit(plans, 'create-membership-plan') },
    );
  }

  if (path === plans || path === plans + '{key}/') {
    const href = plans + data.key + '/';
    return controls(
      { self: link(href) },
      {
        'update-plan': change(href, 'update-membership-plan'),
        'delete-plan': change(href, 'delete-membership-plan', 'DELETE'),
      },
    );
  }

  if (path === grants && method === 'GET') {
    return controls(
      {
        self: link(grants),
        grant: link(grants + '{id}/'),
        members: link(entry + 'admin/memberships/members/{?search}'),
      },
      { 'create-grant': submit(grants, 'create-membership-grant') },
    );
  }

  if (path.startsWith(grants)) {
    return controls(
      { self: link(item) },
      {
        'revoke-grant': change(item, 'revoke-membership-grant', 'DELETE'),
        'replace-grant': change(item + 'replacement/', 'replace-membership-grant', 'POST'),
      },
    );
  }

  switch (path) {
    case session:
      return discovery(data.user, data.feature_flags);
    case entry + 'account/':
      return controls(
        { self: link(path) },
        data.method
          ? {
              'verify-export': {
                ...submit('/accounts/github/login/', 'verify', 'application/x-www-form-urlencoded'),
                values: { next: '/account', purpose: 'export' },
              },
              ...(!data.protected && {
                'verify-delete': {
                  ...submit(
                    '/accounts/github/login/',
                    'verify',
                    'application/x-www-form-urlencoded',
                  ),
                  values: { next: '/account', purpose: 'delete' },
                },
              }),
            }
          : {},
      );
    case entry + 'membership/':
    case entry + 'admin/memberships/matrix/':
    case entry + 'account/export/':
      return controls();
    case entry + 'account/terms/':
      return controls(
        { self: link(path) },
        ['registration', 'required'].includes(data.state)
          ? { 'accept-terms': submit(path, 'accept-terms') }
          : data.state === 'notice'
            ? { 'dismiss-notice': submit(path + 'dismissals/', 'dismiss-notice') }
            : {},
      );
    case entry + 'wheels/current/':
    case entry + 'wheels/{id}/':
      return controls({ self: link(wheel) });
    case entry + 'tea-types/':
      return controls({ self: link(path) });
    case teas:
      return method === 'POST' ? teaControls(data) : page(path, data);
    case entry + 'teas/{id}/':
      return teaControls(data);
    case timeline:
      return method === 'POST' ? controls({ review: link(tasting) }) : page(path, data);
    case timeline + '{id}/':
      return controls(
        { self: link(tasting), wheel: link(wheel), sharing: link(sharing), state: link(state) },
        {
          'edit-metadata': patch(tasting, 'edit-metadata'),
          'move-to-trash': patch(state, 'move-to-trash', { state: 'trashed' }, version),
        },
      );
    case timeline + '{id}/state/':
      return lifecycle(data.state === 'active');
    case timeline + '{id}/sharing/':
      return grant(data.enabled);
    case entry + 'public/tastings/{token}/':
      return controls();
    case trash:
      return page(path, data);
    default:
      throw Error('Missing discovery example for ' + method + ' ' + path);
  }
}
