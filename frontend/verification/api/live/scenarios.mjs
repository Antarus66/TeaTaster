import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

import { readCurrentWheel, readCurrentWheelV2 } from '@/features/shell/services/wheel';
import {
  readPinnedWheel,
  readPinnedWheelV2,
  readCurrentWheelV2 as tastingWheelV2,
} from '@/features/tasting/services/api';
import { writeTea } from '@/features/tea-collection/services/teaService';
import { api } from '@/shared/http';
import { publishedWheel, validateWheel } from '@/shared/models/wheel';
import { share } from '#verification/api/live/sharing.mjs';
import { history, retryPending } from '#verification/api/live/history.mjs';
import { exerciseNegotiation } from '#verification/api/live/negotiated/scenarios.mjs';

import {
  resourceReader,
  denialCases,
  exerciseResources,
} from '#verification/api/live/versioned/resources.mjs';

function check(condition) {
  // Assertion libraries may include the compared values in failure messages.
  if (!condition) throw Error('Unexpected API behavior');
}

function checkLemon(leaf) {
  check(leaf.en === 'Lemon' && leaf.ua === 'Лимон' && leaf.cs === 'Citron');
}

function lemonId(nodes) {
  for (const node of nodes) {
    if (node.kind === 'leaf' && node.en === 'Lemon') {
      checkLemon(node);
      return node.id;
    }

    const found = lemonId(node.children ?? []);

    if (found) return found;
  }
}

async function readWheel(call) {
  const wheel = publishedWheel(await call('current', { service: readCurrentWheel }));
  await call('headCurrent');
  assert.throws(() => publishedWheel({ ...wheel, root: null }));
  assert.throws(() => publishedWheel({ ...wheel, revision: undefined }));
  const leaves = validateWheel(wheel, true);
  const leaf = lemonId(wheel.root.children);
  check(leaves.has(leaf));
  const pinned = await call('pinned', {
    id: wheel.id,
    service: () => readPinnedWheel(api, wheel.id),
  });
  await call('headPinned', { id: wheel.id });
  await call('missingPinned', { id: wheel.id + 1 });
  await call('headMissingPinned', { id: wheel.id + 1 });
  publishedWheel(pinned);
  check(isDeepStrictEqual(pinned, wheel));
  await versionedWheels(call, wheel);
  return { wheel, leaf };
}

async function versionedWheels(call, wheel) {
  const id = wheel.id;
  const current = publishedWheel(await call('v2Current', { service: readCurrentWheelV2 }));
  assert.deepEqual(current, wheel);
  assert.deepEqual(await call('v2CurrentTasting', { service: tastingWheelV2 }), wheel);
  const pinned = await call('v2Pinned', { id, service: () => readPinnedWheelV2(api, id) });
  assert.deepEqual(pinned, current);
  const historic = await call('historic', { id: 1 });
  assert.deepEqual(await call('v2Historic', { id: 1 }), historic);
  publishedWheel(historic);
  await call('headV2Current');
  await call('headV2Pinned', { id });
  await call('v2WheelOptions');
  await call('v2WheelMethod', { id });
  await call('v2CurrentFormat', { accept: 'text/html' });
  await call('v2PinnedFormat', { id, accept: 'application/xml' });
  await call('v2MissingPinned', { id: id + 1 });
  await call('headV2Missing', { id: id + 1 });
}

async function createTea(call) {
  const [kind] = await call('kinds');
  check(kind.id > 0 && kind.name);
  check(isDeepStrictEqual(await call('emptyTeas'), { results: [], next: null }));
  const body = { name: 'Morning', type: kind.id, year: null };
  const tea = await call('createTea', { body });
  check(tea.name === body.name && tea.year === null && tea.type_name === kind.name);
  check(isDeepStrictEqual(await call('teas'), { results: [tea], next: null }));
  check((await call('badTeaCursor', { query: '?cursor=bad' })) === 'Invalid cursor');
  check(isDeepStrictEqual(await call('tea', { id: tea.id }), tea));
  const id = tea.id;
  await call('teaOptions', { id });
  await call('unsupported', { id });
  await call('missingTea', { id: id + 1 });
  await call('editMissingTea', { id: id + 1 });
  const invalid = await call('invalidTea', { body: { ...body, name: '' } });
  assert.deepEqual(JSON.parse(invalid), { name: ['This field may not be blank.'] });
  const invalidEdit = await call('invalidEdit', { id, body: { year: 0 } });
  assert.match(JSON.parse(invalidEdit).year[0], /greater than or equal to 1/);
  const changed = await call('editTea', { id, body: { year: 2024 } });
  check(isDeepStrictEqual(changed, { ...tea, year: 2024 }));
  return changed;
}

async function save(call, tea, wheel, leaf, owner) {
  const body = {
    draft_id: randomUUID(),
    started_at: '2026-01-02T03:04:05Z',
    wheel: wheel.id,
    tea: tea.id,
    notes: 'Synthetic note',
    tracking: true,
    groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 4 } }],
  };
  await call('formSave', { form: true });
  await call('formPurge', { form: true });
  const invalid = await call('invalidSave', { body: {} });
  assert.deepEqual(JSON.parse(invalid), ['This field may not be null.']);
  const receipt = await retryPending(call, owner, body, 'save');
  check(receipt.id > 0 && receipt.draft_id === body.draft_id);
  check(isDeepStrictEqual(await call('replay', { body }), receipt));
  const conflict = await call('changedDraft', { body: { ...body, rating: 2 } });
  check(conflict === 'Draft already saved with different content');
  const invalidFilter = await call('invalidFilter', { query: '?page=0' });
  assert.match(JSON.parse(invalidFilter).page[0], /greater than or equal to 1/);
  const timeline = await call('timeline', { query: '?zone=UTC&page=1&name=Morning&aroma=' + leaf });
  check(timeline.total === 1 && timeline.results[0].id === receipt.id);
  check(timeline.results[0].choices[0].id === leaf);
  checkLemon(timeline.results[0].choices[0]);
  checkLemon(timeline.aromas.find(({ id }) => id === leaf));
  const id = receipt.id;
  const detail = await call('detail', { id });
  publishedWheel(detail.wheel);
  check(isDeepStrictEqual(detail.wheel, wheel) && isDeepStrictEqual(detail.tea, tea));
  check(detail.notes === body.notes && detail.rating === null);
  check(detail.groups[0].picks[0] === leaf && detail.groups[0].intensities[leaf] === 4);
  await call('tastingOptions', { id });
  assert.ok(!('entry_version' in detail) && !('entry_version' in timeline.results[0]));
  const invalidCorrection = await call('invalidCorrection', { id, body: { rating: 6 } });
  assert.match(JSON.parse(invalidCorrection).rating[0], /less than or equal to 5/);
  const corrected = await call('correct', { id, body: { rating: 5 } });
  publishedWheel(corrected.wheel);
  check(isDeepStrictEqual(corrected, { ...detail, rating: 5 }));
  return { detail: corrected, body, receipt };
}

async function archive(call, tea) {
  const change = { id: tea.id, body: { archive: true } };
  const archived = await call('archive', change);
  check(archived.archived_at && archived.id === tea.id);
  assert.deepEqual(await call('archiveAgain', change), archived);
  const page = await call('archived', { query: '?archived=true' });
  assert.deepEqual(page, { results: [archived], next: null });
  const body = { name: 'Afternoon', type: tea.type };
  const ignored = await call('ignoredCreate', {
    body,
    ignored: true,
    service: () => writeTea(null, body),
  });
  assert.equal(ignored.name, body.name);
  const edit = { producer: 'Farm' };
  const changed = await call('ignoredEdit', {
    id: ignored.id,
    body: edit,
    ignored: true,
    service: () => writeTea(ignored.id, edit),
  });
  assert.deepEqual(changed, { ...ignored, ...edit });
}

async function guestAccess(call) {
  for (const name of [
    'guestLogout',
    'guestKinds',
    'guestTeas',
    'guestCreateTea',
    'guestTea',
    'guestEditTea',
    'guestTimeline',
    'guestSave',
    'guestDetail',
    'guestCorrect',
    'guestGrant',
    'guestIssue',
    'guestConsent',
    'guestRevoke',
    'guestTrash',
    'guestRestore',
    'guestBin',
    'guestPurge',
  ]) {
    await call(name, { id: 1, anonymous: true });
  }
}

export async function exercise(call, login, { removeFixtures, stopDatabase, seedTeas }) {
  check((await call('ready')).ready === true);
  await call('headReady');
  await call('swagger');
  await call('redoc');
  await call('slash');
  const guest = await call('guest');
  check(guest.user === null && guest.csrf);
  await call('headGuest');
  await call('sessionOptions');
  await guestAccess(call);
  const read = resourceReader(call);
  await denialCases(read);
  const { wheel, leaf } = await readWheel(call);
  await login(guest.csrf);
  const member = await call('member');
  check(member.user.role === 'member' && member.user.id && member.csrf);
  await call('headMember');
  const tea = await createTea(call);
  const saved = await save(call, tea, wheel, leaf, member.user.id);
  assert.deepEqual(await call('versionTwoReplay', { body: saved.body }), saved.receipt);
  await share(call, saved.detail);
  await history(call, saved, tea, member.user.id);
  assert.deepEqual(await call('versionTwoPurged', { body: saved.body }), saved.receipt);
  await archive(call, tea);
  await seedTeas();
  await exerciseResources(read, login, member, wheel, leaf, call);
  await exerciseNegotiation(call, login, member, wheel, leaf);
  await removeFixtures();
  await read('session', 'unavailable');
  await call('missingCurrent');
  await call('v2MissingCurrent');
  await call('headMissingCurrent');
  assert.equal(await call('unavailableSession'), 'Session unavailable');
  await call('headUnavailable');
  await call('logout', { body: {} });
  check((await call('loggedOut')).user === null);
  await stopDatabase();
  check(JSON.parse(await call('outage', { anonymous: true })).ready === false);
  await call('headOutage', { anonymous: true });
}
