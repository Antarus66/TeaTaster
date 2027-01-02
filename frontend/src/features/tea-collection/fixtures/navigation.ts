import type { TeaRow } from '@/features/tea-collection/types/resources';

export const media = 'application/vnd.tea-taster+json';
const owner = '23acdd77-5a8d-4c28-92cb-1256585286b9';
const href = (path: string) => ({ href: '/api/v2/' + path });

function post(path: string, input: string) {
  return {
    ...href(path),
    input,
    type: 'application/json',
    method: 'POST',
    requires: ['csrf'],
    values: {},
  };
}

export function session(id = owner) {
  return Response.json(
    {
      data: {
        user: {
          id,
          name: 'Owner',
          membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
          premium_styles: false,
          role: 'member',
          image: null,
        },
        csrf: 'proof',
      },
      _links: {
        'current-wheel': href('wheels/current/'),
        wheel: href('wheels/{id}/'),
        terms: href('account/terms/'),
        account: href('account/'),
        membership: href('membership/'),
        'tea-types': href('tea-types/'),
        teas: href('teas/{?archived}'),
        tasting: href('tastings/{id}/'),
        timeline: href('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
        trash: href('trash/'),
      },
      _actions: {
        'create-tea': post('teas/', 'create-tea'),
        'save-tasting': post('tastings/', 'save-tasting'),
        'sign-out': { ...post('session/', 'sign-out'), type: 'none', method: 'DELETE' },
      },
    },
    { headers: { 'Content-Type': media } },
  );
}

export const headers = { 'Content-Type': media };

function controls(row: TeaRow, validator: string) {
  const path = 'teas/' + row.id + '/';
  const archive = row.archived_at === null;
  const transition = archive ? 'archive' : 'reactivate';
  const patch = (input: string) => ({
    ...post(path, input),
    method: 'PATCH',
    validator,
    requires: ['csrf', 'if-match'],
  });
  return {
    _links: { self: href(path) },
    _actions: {
      'edit-tea': patch('edit-tea'),
      [transition]: { ...patch(transition), values: { archive } },
    },
  };
}

export function page(row: TeaRow, tag: string, next: string | null = null) {
  const self = href(row.archived_at ? 'teas/?archived=true' : 'teas/');
  const url =
    self.href + (row.archived_at ? '&' : '?') + 'cursor=' + encodeURIComponent(next ?? '');
  return Response.json(
    {
      data: { results: [row], next },
      _items: { [row.id]: controls(row, tag) },
      _actions: {},
      _links: next ? { self, next: { href: url } } : { self },
    },
    { headers: next ? { ...headers, Link: '<' + url + '>; rel="next"' } : headers },
  );
}

export function result(row: TeaRow, status = 200) {
  return Response.json({ data: row, ...controls(row, 'self') }, { status, headers });
}

export function kinds() {
  return Response.json(
    { data: [{ id: 2, name: 'Green' }], _links: { self: href('tea-types/') }, _actions: {} },
    { headers },
  );
}
