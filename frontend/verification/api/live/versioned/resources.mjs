import { checkProfile, checkProfiles } from '#verification/api/live/history/profiles.mjs';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';

import { checkMountains } from '#verification/api/live/versioned/mountains.mjs';
import { featureRequest } from '#verification/api/live/versioned/services.mjs';
import { errors } from '#verification/api/resources.mjs';
import { checkPublic } from '#verification/api/live/sharing.mjs';

export function resourceReader(call) {
  return (key, variant, options) =>
    call('resource-' + key + '-' + variant, {
      ...options,
      service: featureRequest(key, variant, options),
    });
}

export async function denialCases(read) {
  const guest = await read('session', 'Guest');
  assert.equal(guest.user, null);
  assert.ok(guest.csrf);

  for (const key of errors.guest[1]) await read(key, 'guest', { id: 1 });

  return guest;
}

async function invalidRequests(read) {
  const unknown = { id: 999999, token: 'unavailable' };

  for (const key of errors.format[1]) {
    await read(key, 'format', { ...unknown, accept: 'text/html' });
  }

  for (const key of errors.missing[1]) await read(key, 'missing', unknown);

  for (const key of ['create', 'save', 'purge']) {
    await read(key, 'form', { form: true });
    await read(key, 'invalid', { body: {} });
  }

  for (const key of ['teas', 'trash']) await read(key, 'invalid', { query: '?cursor=unknown' });

  await read('timeline', 'invalid', { query: '?page=0' });
  await read('leave', 'invalid', { legacy: true });
}

async function rejectWrite(read, key, id, etag, body) {
  await read(key, 'required', { id, body });
  await read(key, 'stale', { id, body, ifMatch: '"expired"' });
  await read(key, 'form', { id, form: true, ifMatch: etag });
  await read(key, 'invalid', { id, body, ifMatch: etag });
}

async function collection(read) {
  const [type] = await read('types', 'Types');
  assert.ok(type.id > 0 && type.name);
  const input = { name: 'Resource tea', type: type.id, year: 2024 };
  const ignored = await read('create', 'IgnoredCreate', {
    body: { ...input, name: 'Ignored' },
    ignored: true,
    capture: true,
  });
  const archived = await read('edit', 'IgnoredEdit', {
    id: ignored.data.id,
    body: { archive: true },
    ifMatch: ignored.etag,
    ignored: true,
  });
  assert.equal(archived.id, ignored.data.id);
  assert.ok(archived.archived_at);
  const created = await read('create', 'Created', { body: input });
  assert.equal(created.name, input.name);
  const id = created.id;
  const detail = await read('tea', 'Detail', { id, capture: true });
  assert.deepEqual(detail.data, created);
  await rejectWrite(read, 'edit', id, detail.etag, { year: 0 });
  const updated = await read('edit', 'Updated', {
    id,
    capture: true,
    ifMatch: detail.etag,
    body: { name: 'Updated' },
  });
  assert.deepEqual(updated.data, { ...created, name: 'Updated' });
  assert.notEqual(updated.etag, detail.etag);
  await read('edit', 'earlier', { id, ifMatch: detail.etag, body: { name: 'Lost' } });
  const first = await read('teas', 'Page', { query: '?archived=false', capture: true, link: true });
  const options = await read('teas', 'Options');
  assert.deepEqual(options.results, first.data.results);
  const cursor = first.data.next;
  assert.equal(first.data.results.length, 100);
  assert.ok(cursor);
  const next = first.link.match(/^<([^>]+)>; rel="next"$/)[1];
  const target = new URL(next, 'https://example.test');
  assert.equal(target.pathname, '/api/v2/teas/');
  assert.equal(target.searchParams.get('cursor'), cursor);
  assert.equal(target.searchParams.get('archived'), 'false');
  assert.ok(next.startsWith('/api/v2/teas/?'));
  const last = await read('teas', 'Next', { query: target.search });
  const ids = [...first.data.results, ...last.results].map((row) => row.id);
  assert.equal(last.next, null);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes(id));
  return updated;
}

async function submit(read, tea, body) {
  const receipt = await read('save', 'Created', { body });
  assert.equal(receipt.draft_id, body.draft_id);
  assert.ok(receipt.id > 0);
  assert.deepEqual(await read('save', 'Replay', { body }), receipt);
  await read('save', 'conflict', { body: { ...body, rating: 3 } });
  const id = receipt.id;
  const timeline = await read('timeline', 'Timeline', {
    query: '?zone=UTC&name=Updated&aroma=' + body.groups[0].picks[0] + '&page=1',
  });
  assert.equal(timeline.total, 1);
  assert.equal(timeline.results[0].id, id);
  assert.equal(timeline.results[0].choices[0].id, body.groups[0].picks[0]);
  const { data, etag } = await read('detail', 'Review', { id, capture: true });
  checkProfile(timeline, data);
  assert.equal(data.wheel.id, body.wheel);
  assert.deepEqual(data.tea, tea);
  assert.equal(data.notes, body.notes);
  await rejectWrite(read, 'correct', id, etag, { groups: [{ number: 1, picks: [] }] });
  const detail = await read('correct', 'Corrected', { id, body: { rating: 4 }, ifMatch: etag });
  assert.deepEqual(detail, { ...data, rating: 4 });
  await read('correct', 'earlier', { id, ifMatch: etag, body: { rating: 3 } });
  return { detail, receipt };
}

async function permissions(read, detail, retire) {
  const id = detail.id;
  const current = await read('grant', 'Private', { id, capture: true });
  assert.deepEqual(current.data, { enabled: false, include_notes: false, path: null });
  const update = (variant, ifMatch, body) =>
    read('change', variant, { id, ifMatch, body, capture: true });
  await rejectWrite(read, 'change', id, current.etag, { enabled: true, include_notes: true });
  await read('change', 'legacyOnly', { id, legacy: true, body: { enabled: true } });
  await read('change', 'legacy', {
    id,
    ifMatch: current.etag,
    legacy: true,
    body: { enabled: true },
  });
  assert.deepEqual(await read('grant', 'AfterDenial', { id, capture: true }), current);
  await update('conflict', current.etag, { include_notes: true });
  const issued = await update('Issued', current.etag, { enabled: true });
  assert.equal(issued.data.enabled, true);
  assert.equal(issued.data.include_notes, false);
  assert.match(issued.data.path, /^\/share\/[^/]+$/);
  const token = issued.data.path.slice(7);
  await retire({ id, token, tea: detail.tea.id, wheel: detail.wheel.id });
  const visitor = { token, anonymous: true };
  await inspect(read, 'public', visitor);
  checkPublic(await read('public', 'Visitor', visitor), detail, false);
  const consent = await update('Consent', issued.etag, { include_notes: true });
  assert.equal(consent.data.include_notes, true);
  checkPublic(await read('public', 'WithNotes', visitor), detail, true);
  checkPublic(await read('public', 'SignedIn', { token }), detail, true);
  const revoked = await update('Revoked', consent.etag, { enabled: false });
  assert.deepEqual(revoked.data, current.data);
  await read('change', 'earlier', { id, ifMatch: current.etag, body: { enabled: true } });
  await read('public', 'revoked', visitor);
  assert.deepEqual(await read('grant', 'Disabled', { id }), current.data);
}

async function inspect(read, key, options) {
  await read(key, 'methods', options);
  await read(key, 'unsupported', options);

  if (key !== 'purge') await read(key, 'head', options);
}

async function bin(read, id) {
  const current = await read('state', 'Active', { id, capture: true });
  assert.deepEqual(current.data, { state: 'active' });
  await rejectWrite(read, 'move', id, current.etag, { state: 'unknown' });
  const move = (variant, ifMatch, state) =>
    read('move', variant, { id, ifMatch, body: { state }, capture: true });
  const trashed = await move('Trashed', current.etag, 'trashed');
  assert.deepEqual(trashed.data, { state: 'trashed' });
  assert.deepEqual(await move('Repeat', trashed.etag, 'trashed'), trashed);
  const prior = await read('trash', 'Page');
  const restored = await move('Restored', trashed.etag, 'active');
  assert.notEqual(restored.etag, current.etag);
  await read('move', 'earlier', { id, ifMatch: current.etag, body: { state: 'trashed' } });
  await move('Again', restored.etag, 'trashed');
  const replacement = await read('trash', 'Replaced');
  const proof = (page) => {
    const [row] = page.results;
    assert.equal(row.id, id);
    assert.match(row.entry_version, /^[a-f0-9-]{36}$/);
    return { body: { ids: [id], entry_versions: { [id]: row.entry_version } } };
  };
  assert.notDeepEqual(proof(prior), proof(replacement));
  await read('purge', 'conflict', proof(prior));
  assert.deepEqual(await read('trash', 'Retained'), replacement);
  await read('purge', 'Confirmed', proof(replacement));
}

async function checkOriginal(read, original, wheel, tea, { legacy, survivor }, leaf) {
  const fruit = original.root.children[3].children.find((note) => note.en === 'Lychee');
  const family = wheel.root.children[3];
  const draft = {
    draft_id: randomUUID(),
    tea,
    started_at: '2026-01-02T03:04:05Z',
    tracking: false,
    wheel: wheel.id,
  };

  for (const [variant, id] of [
    ['retiredFruit', fruit.id],
    ['family', family.id],
    ['subgroup', family.children[0].id],
    ['unpublishedCanonical', survivor],
  ]) {
    await read('save', variant, { body: { ...draft, groups: [{ picks: [id] }] } });
  }

  await read('save', 'premiumEdition', {
    body: { ...draft, wheel: original.id, groups: [{ picks: [fruit.id] }] },
  });
  const groups = [{ picks: [leaf], intensities: { [leaf]: 3 } }];
  const body = { ...draft, wheel: legacy.id, groups };
  const saved = await read('save', 'OriginalCreated', { body });
  assert.deepEqual(await read('save', 'OriginalReplay', { body }), saved);
  const review = await read('detail', 'OriginalReview', { id: saved.id });
  assert.deepEqual(review.wheel, legacy);
  assert.equal(review.tracking, false);
  assert.deepEqual(review.groups[0].picks, groups[0].picks);
  assert.deepEqual(review.groups[0].intensities, groups[0].intensities);
  await read('detail', 'privateReview', { id: saved.id, anonymous: true });
  return { tasting: saved.id, wheel: legacy.id, node: leaf, intensity: 3 };
}

export async function exerciseResources(read, login, wheel, leaf, retire, original, catalog) {
  const member = await read('session', 'Member');
  assert.ok(member.user.id && member.user.role === 'member' && member.csrf);
  await invalidRequests(read);
  await read('leave', 'csrf', { omitCsrf: true });
  assert.deepEqual((await read('session', 'AfterDenial')).user, member.user);
  const tea = await collection(read);
  const body = {
    draft_id: randomUUID(),
    started_at: '2026-01-02T03:04:05Z',
    wheel: wheel.id,
    tea: tea.data.id,
    notes: 'Private',
    tracking: true,
    groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 4 } }],
  };
  const { detail, receipt } = await submit(read, tea.data, body);
  assert.equal(detail.wheel.revision, 14);
  assert.deepEqual(detail.wheel.edition, wheel.edition);
  assert.deepEqual(detail.wheel.root, wheel.root);
  assert.deepEqual(detail.groups[0].intensities, body.groups[0].intensities);
  const originalPick = await checkOriginal(read, original, wheel, tea.data.id, catalog, leaf);
  await checkProfiles(catalog.project, catalog.call, detail, originalPick);
  await checkMountains({ ...catalog, read, login, owner: member.user.id, wheel, original, body });

  for (const key of ['session', 'types', 'teas', 'timeline', 'trash', 'purge']) {
    await inspect(read, key);
  }

  await inspect(read, 'tea', { id: tea.data.id, etag: tea.etag });

  for (const key of ['state', 'detail', 'grant']) await inspect(read, key, { id: receipt.id });

  await permissions(read, detail, retire);
  await bin(read, receipt.id);
  assert.deepEqual(await read('save', 'Purged', { body }), receipt);
  const archived = await read('edit', 'Archive', {
    id: tea.data.id,
    ifMatch: tea.etag,
    body: { archive: true },
  });
  assert.ok(archived.archived_at);
  const page = await read('teas', 'Archived', { query: '?archived=true' });
  assert.ok(page.results.some((row) => row.id === tea.data.id));
  await read('leave', 'Logout');
  const guest = await read('session', 'Reconnect');
  assert.equal(guest.user, null);
  await login(guest.csrf);
  return { member, originalPick };
}
