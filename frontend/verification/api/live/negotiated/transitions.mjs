import { strict as assert } from 'node:assert';

import { checkPublic } from '#verification/api/live/sharing.mjs';
import {
  root,
  link,
  self,
  action,
  envelope,
  stateControls,
} from '#verification/api/live/negotiated/controls.mjs';

export async function sharing(read, detail) {
  const id = detail.id;
  const href = root + 'tastings/' + id + '/sharing/';
  const update = (name, ifMatch, body) => read(name, { id, ifMatch, body, capture: true });
  const disabled = {
    'enable-sharing': action(href, 'PATCH', 'sharing-enabled', { enabled: true }),
  };
  const enabled = {
    'disable-sharing': action(href, 'PATCH', 'sharing-enabled', { enabled: false }),
    'change-note-consent': action(href, 'PATCH', 'change-note-consent'),
  };
  const grant = await read('grant', { id, capture: true });
  assert.deepEqual(envelope(grant.data, self(href), disabled), {
    enabled: false,
    path: null,
    include_notes: false,
  });
  const issued = await update('issue', grant.etag, { enabled: true });
  const data = envelope(issued.data, self(href), enabled);
  assert.match(data.path, /^\/share\/[^/]+$/);
  assert.deepEqual(data, { enabled: true, path: data.path, include_notes: false });
  assert.notEqual(issued.etag, grant.etag);
  const token = data.path.slice('/share/'.length);
  const visitor = { token, anonymous: true };
  checkPublic(envelope(await read('public', visitor), {}), detail, false);
  const consent = await update('consent', issued.etag, { include_notes: true });
  assert.deepEqual(envelope(consent.data, self(href), enabled), { ...data, include_notes: true });
  assert.notEqual(consent.etag, issued.etag);
  const visible = await read('visible', visitor);
  checkPublic(envelope(visible, {}), detail, true);
  assert.deepEqual(await read('signed', { token }), visible);
  const revoked = await update('revoke', consent.etag, { enabled: false });
  assert.deepEqual(revoked.data, grant.data);
  assert.notEqual(revoked.etag, grant.etag);
  await read('unavailable', visitor);
}

function confirmation(value, id, path, etag) {
  const actions = { purge: action(root + 'trash/purges/', 'POST', 'purge') };
  const controls = { _links: { state: link(path) }, _actions: stateControls(path, true, etag) };
  const page = envelope(value, self(root + 'trash/'), actions, { [id]: controls });
  assert.equal(page.next, null);
  assert.equal(page.results.length, 1);
  const [row] = page.results;
  assert.equal(row.id, id);
  assert.match(row.entry_version, /^[a-f0-9-]{36}$/);
  return { body: { ids: [id], entry_versions: { [id]: row.entry_version } } };
}

export async function lifecycle(read, id, active, move) {
  const tasting = root + 'tastings/' + id + '/';
  const path = tasting + 'state/';
  const activeLinks = { ...self(path), review: link(tasting) };
  const update = (name, control) =>
    read(name, { id, ifMatch: control.validator, body: control.values, capture: true });
  assert.deepEqual(envelope(active.data, activeLinks, stateControls(path, false)), {
    state: 'active',
  });
  const trashed = await update('move', move);
  assert.deepEqual(envelope(trashed.data, self(path), stateControls(path, true)), {
    state: 'trashed',
  });
  const month = await read('monthTrash', {
    query: '?name=Negotiated&zone=UTC&start=2026-03-01&end=2026-03-31&page=1',
  });
  assert.equal(month.data.total, 0);
  const page = await read('bin');
  const old = confirmation(page, id, path, trashed.etag);
  const restore = page._items[id]._actions.restore;
  const restored = await update('restore', restore);
  assert.deepEqual(restored.data, active.data);
  assert.notEqual(restored.etag, active.etag);
  const again = await update('moveAgain', {
    ...restored.data._actions['move-to-trash'],
    validator: restored.etag,
  });
  assert.deepEqual(again.data, trashed.data);
  assert.notEqual(again.etag, trashed.etag);
  const current = confirmation(await read('replaced'), id, path, again.etag);
  assert.notDeepEqual(old, current);
  await read('stalePurge', old);
  await read('purge', current);
  assert.deepEqual(envelope(await read('emptyBin'), self(root + 'trash/'), {}, {}), {
    next: null,
    results: [],
  });
}
