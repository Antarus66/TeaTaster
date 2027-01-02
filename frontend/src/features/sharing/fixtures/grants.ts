import { offered } from '#verification/openapi/cases/controls.mjs';

export const media = 'application/vnd.tea-taster+json';
const leaf = 'ae29d35d-34d4-40a5-98cd-81914da5eea1';
export const user = {
  id: leaf,
  name: 'Owner',
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
  premium_styles: false,
  role: 'member',
  image: null,
};
const date = '2026-03-15T13:00:00Z';
export const tasting = {
  id: 7,
  tracking: false,
  started_at: date,
  saved_at: date,
  tea: { id: 2, type: 1, type_name: 'Green', name: 'Spring', archived_at: null },
  wheel: {
    id: 1,
    revision: 1,
    published: date,
    root: {
      color: 'white',
      children: [{ kind: 'leaf', id: leaf, en: 'Rose', ua: 'Троянда', color: '' }],
    },
  },
  groups: [{ picks: [leaf] }],
};
export const hidden = { enabled: false, include_notes: false, path: null };
export const shared = { enabled: true, include_notes: false, path: '/share/sample' };
export const detail = '/api/v2/tastings/7/';
export const target = detail + 'sharing/';

export function reply(path: string, data: object, tag?: string) {
  const controls = offered({ path: '/api/v2/' + path, method: 'GET' }, data);
  return Response.json(
    { data, ...controls },
    {
      headers: { 'Content-Type': media, ...(tag && { ETag: tag }) },
    },
  );
}
export const grant = (data: object, tag?: string) => reply('tastings/{id}/sharing/', data, tag);

export function discovery() {
  return reply('session/', { user, csrf: 'session' });
}
export function parentDetail() {
  return reply('tastings/{id}/', tasting, '"tasting"');
}
export function staleGrant() {
  return Response.json(
    {
      status: 412,
      type: 'urn:tea-taster:problem:precondition-failed',
      title: 'Precondition Failed',
      detail: 'Refresh the current version',
    },
    { status: 412, headers: { 'Content-Type': 'application/problem+json' } },
  );
}
