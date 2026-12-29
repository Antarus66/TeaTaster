import { checkProfile } from '#verification/api/live/history/profiles.mjs';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';

import { checkMonth } from '#verification/api/live/negotiated/activity.mjs';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import {
  root,
  link,
  self,
  session,
  teaControls,
  teaPage,
  envelope,
  detail,
} from '#verification/api/live/negotiated/controls.mjs';
import { sharing, lifecycle } from '#verification/api/live/negotiated/transitions.mjs';

async function collection(call, read) {
  const [type] = envelope(await read('types'), self(root + 'tea-types/'));
  assert.ok(type.id > 0 && type.name);
  const input = { name: 'Negotiated', type: type.id, year: 2025 };
  const created = await read('create', { body: input, capture: true });
  const tea = created.data.data;
  const id = tea.id;
  assert.ok(id > 0);
  assert.equal(tea.name, input.name);
  assert.equal(tea.type_name, type.name);
  assert.deepEqual(created.data, { data: tea, ...teaControls(tea) });
  const current = await read('tea', { id, capture: true });
  assert.deepEqual(current, created);
  await call('vendorTeaHead', { id, etag: current.etag, accept: vendor });
  const plain = await call('plainTea', { id, capture: true });
  assert.deepEqual(plain.data, tea);
  assert.notEqual(plain.etag, current.etag);
  const body = { archive: true };
  await read('wrongVariant', { id, ifMatch: plain.etag, body });
  await call('plainWrongVariant', { id, ifMatch: current.etag, body });

  const query = '?archived=false';
  const first = await read('first', { query, capture: true, link: true });
  const initial = teaPage(first, query);
  assert.equal(initial.results.length, 100);
  assert.ok(initial.next);
  const continuation = first.data._links.next.href.slice((root + 'teas/').length);
  const next = await read('next', { query: continuation, capture: true, link: true });
  const last = teaPage(next, continuation);
  assert.equal(last.next, null);
  const ids = [...initial.results, ...last.results].map((row) => row.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes(id));
  const controls = first.data._items[id] ?? next.data._items[id];
  assert.deepEqual(controls, teaControls(tea, current.etag));
  const archived = await read('archive', {
    id,
    body,
    ifMatch: controls._actions.archive.validator,
    capture: true,
  });
  const archivedTea = archived.data.data;
  assert.ok(archivedTea.archived_at);
  assert.deepEqual(archivedTea, { ...tea, archived_at: archivedTea.archived_at });
  assert.deepEqual(archived.data, { data: archivedTea, ...teaControls(archivedTea) });
  const active = await read('restoreTea', { id, body: { archive: false }, ifMatch: archived.etag });
  assert.deepEqual(active, current.data);
  return tea;
}

async function submit(read, body, tea, wheel) {
  const saved = await read('save', { body });
  const id = saved.data.id;
  assert.ok(id > 0);
  const href = root + 'tastings/' + id + '/';
  const receipt = envelope(saved, { review: link(href) });
  assert.deepEqual(receipt, { id, draft_id: body.draft_id });
  assert.deepEqual(await read('replay', { body }), saved);
  await read('conflict', { body: { ...body, rating: 3 } });
  const query = '?name=Negotiated&page=1';
  const page = await read('timeline', { query, capture: true, link: true });
  assert.equal(page.link, null);
  const timeline = envelope(
    page.data,
    self(root + 'tastings/' + query),
    {},
    {
      [id]: { _links: { review: link(href) }, _actions: {} },
    },
  );
  assert.equal(timeline.total, 1);
  assert.equal(timeline.results[0].id, id);
  assert.equal(timeline.results[0].choices[0].id, body.groups[0].picks[0]);
  const active = await read('active', { id, capture: true });
  const current = await read('detail', { id, capture: true });
  const data = detail(current.data, id, wheel.id, active.etag);
  checkProfile(timeline, data);
  assert.deepEqual(data.tea, tea);
  assert.deepEqual(data.wheel, wheel);
  assert.equal(data.notes, body.notes);
  const change = { id, ifMatch: current.etag, body: { rating: 5 } };
  const corrected = await read('correct', { ...change, capture: true });
  assert.notEqual(corrected.etag, current.etag);
  const updated = detail(corrected.data, id, wheel.id, active.etag);
  assert.deepEqual(updated, { ...data, rating: 5 });
  await read('stale', change);
  await sharing(read, updated);
  await lifecycle(read, id, active, corrected.data._actions['move-to-trash']);
  const purged = await read('purged', { body });
  assert.deepEqual(envelope(purged, {}), receipt);
}

export async function exerciseNegotiation(call, login, member, wheel, leaf) {
  const read = (name, options = {}) => call('vendor-' + name, { ...options, accept: vendor });
  session(await read('discovery'), member.user);
  const links = self(root + 'wheels/' + wheel.id + '/');
  assert.deepEqual(envelope(await read('wheel'), links), wheel);
  const { alternatives, previews, ...pinned } = wheel;
  assert.deepEqual(previews, []);
  assert.deepEqual(alternatives.map((item) => item.key).sort(), [
    'citrus',
    'cloudy-mountains',
    'ink-currents',
    'lotus',
    'minimal',
    'mountain-fan',
    'ripple-pools',
    'room',
    'shino',
  ]);
  assert.deepEqual(envelope(await read('pinned', { id: wheel.id }), links), pinned);
  const tea = await collection(call, read);
  const body = {
    draft_id: randomUUID(),
    started_at: '2026-03-04T05:06:07Z',
    wheel: wheel.id,
    tea: tea.id,
    notes: 'Negotiated private note',
    tracking: true,
    groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 4 } }],
  };
  await submit(read, body, tea, pinned);
  await checkMonth(call, read, body);
  await read('csrf', { omitCsrf: true });
  await read('logout');
  const guest = session(await read('guest'), null);
  await login(guest.csrf);
  session(await read('reconnect'), member.user);
}
