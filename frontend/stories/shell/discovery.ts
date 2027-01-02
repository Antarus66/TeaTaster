// Deterministic local controls for the same views used by the browser.
const link = (path: string) => ({ href: '/api/v2/' + path });

function submit(path: string, input: string) {
  return {
    ...link(path),
    method: 'POST',
    input,
    type: 'application/json',
    requires: ['csrf'],
    values: {},
  };
}

function update(path: string, input: string, values: object = {}, validator = '"row"') {
  return {
    ...submit(path, input),
    method: 'PATCH',
    values,
    requires: ['csrf', 'if-match'],
    validator,
  };
}

function send(data: unknown, controls: object, headers: Record<string, string> = {}) {
  return Response.json(
    { data, ...controls },
    {
      headers: {
        ...headers,
        'Content-Type': 'application/vnd.tea-taster+json',
        'Cache-Control': 'no-store',
        Vary: 'Accept, Cookie',
      },
    },
  );
}

export const guestProviders = ['google', 'facebook', 'github'] as const;

export function session(guest: boolean) {
  const links = { 'current-wheel': link('wheels/current/'), wheel: link('wheels/{id}/') };
  const user = {
    id: 'd407d6b6-9d95-4d87-af8b-545ea98fc304',
    membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
    premium_styles: false,
    role: 'member',
    image: null,
    name: 'Pat',
  };
  const data = { user: guest ? null : user, csrf: 'story' };

  if (guest) return send(data, { _links: links, _actions: {} });

  return send(data, {
    _links: {
      ...links,
      terms: link('account/terms/'),
      account: link('account/'),
      membership: link('membership/'),
      'tea-types': link('tea-types/'),
      teas: link('teas/{?archived}'),
      timeline: link('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
      tasting: link('tastings/{id}/'),
      trash: link('trash/'),
    },
    _actions: {
      'sign-out': { ...submit('session/', 'sign-out'), method: 'DELETE', type: 'none' },
      'create-tea': submit('teas/', 'create-tea'),
      'save-tasting': submit('tastings/', 'save-tasting'),
    },
  });
}

export function self(path: string, data: unknown) {
  return send(data, { _links: { self: link(path) }, _actions: {} });
}

export function tea(id: number, archived: boolean, validator?: string) {
  const path = 'teas/' + id + '/';
  const input = archived ? 'reactivate' : 'archive';
  return {
    _links: { self: link(path) },
    _actions: {
      'edit-tea': update(path, 'edit-tea', {}, validator),
      [input]: update(path, input, { archive: !archived }, validator),
    },
  };
}

type Row = { id: number };

function item(path: string, id: number) {
  const target = 'tastings/' + id + '/';

  if (path === 'trash/') {
    return {
      _links: { state: link(target + 'state/') },
      _actions: { restore: update(target + 'state/', 'restore', { state: 'active' }) },
    };
  }

  if (path.startsWith('teas/')) return tea(id, path.includes('archived=true'));

  return { _links: { review: link(target) }, _actions: {} };
}

export function page(
  path: string,
  results: Row[],
  timeline?: { total: number; aromas: unknown[]; profile_faces: unknown[] },
) {
  const headers: Record<string, string> = {};
  const links: Record<string, { href: string }> = { self: link(path) };

  if (timeline) {
    const params = new URLSearchParams(path.split('?')[1]);
    const number = Number(params.get('page') ?? 1);
    const navigation = [];

    for (const [rel, next] of [
      ['prev', number - 1],
      ['next', number + 1],
    ] as const) {
      if (next < 1 || (next - 1) * 20 >= timeline.total) continue;

      params.set('page', String(next));
      const target = link('tastings/?' + params);
      links[rel] = target;
      navigation.push('<' + target.href + '>; rel="' + rel + '"');
    }

    if (navigation.length) headers.Link = navigation.join(', ');
  }

  const data = { results, ...(timeline ?? { next: null }) };
  return send(
    data,
    {
      _links: links,
      _actions:
        path === 'trash/' && results.length ? { purge: submit('trash/purges/', 'purge') } : {},
      _items: Object.fromEntries(results.map((row) => [row.id, item(path, row.id)])),
    },
    headers,
  );
}

export function restoredTea(row: Row) {
  return send(row, tea(row.id, false, 'self'), { ETag: '"restored"' });
}

export function restoredTasting() {
  const path = 'tastings/1/state/';
  return send(
    { state: 'active' },
    {
      _links: { self: link(path), review: link('tastings/1/') },
      _actions: { 'move-to-trash': update(path, 'move-to-trash', { state: 'trashed' }, 'self') },
    },
    { ETag: '"active"' },
  );
}
