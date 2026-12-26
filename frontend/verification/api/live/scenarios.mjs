import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

import { publishedWheel, reviewRoot, validateWheel } from '@/shared/models/wheel';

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
  const wheel = publishedWheel(await call('current'));
  const leaves = validateWheel(wheel, true);
  const leaf = lemonId(wheel.root.children);
  check(leaves.has(leaf));
  const pinned = await call('pinned', { id: wheel.id });
  publishedWheel(pinned);
  check(isDeepStrictEqual(pinned, wheel));
  return { wheel, leaf };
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
  const changed = await call('editTea', { id: tea.id, body: { year: 2024 } });
  check(isDeepStrictEqual(changed, { ...tea, year: 2024 }));
  return changed;
}

async function save(call, tea, wheel, leaf) {
  const body = {
    draft_id: randomUUID(),
    started_at: '2026-01-02T03:04:05Z',
    wheel: wheel.id,
    tea: tea.id,
    notes: 'Synthetic note',
    tracking: true,
    groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 4 } }],
  };
  const receipt = await call('save', { body });
  check(receipt.id > 0 && receipt.draft_id === body.draft_id);
  check(isDeepStrictEqual(await call('replay', { body }), receipt));
  const conflict = await call('changedDraft', { body: { ...body, rating: 2 } });
  check(conflict === 'Draft already saved with different content');
  const timeline = await call('timeline', { query: '?zone=UTC&page=1' });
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
  const corrected = await call('correct', { id, body: { rating: 5 } });
  publishedWheel(corrected.wheel);
  check(isDeepStrictEqual(corrected, { ...detail, rating: 5 }));
  return corrected;
}

function checkPublic(received, detail, consent) {
  const { tea, wheel, groups, tracking, started_at, rating, notes } = detail;
  reviewRoot(received.wheel);
  check(
    isDeepStrictEqual(received, {
      tea: { name: tea.name, type_name: tea.type_name, producer: tea.producer, year: tea.year },
      wheel: { revision: wheel.revision, root: wheel.root },
      groups,
      tracking,
      started_at,
      rating,
      ...(consent ? { notes } : {}),
    }),
  );
}

async function share(call, detail) {
  const id = detail.id;
  const current = await call('grant', { id });
  check(current.path === null && !current.include_notes);
  const link = await call('issue', { id });
  check(link.path.startsWith('/share/') && current.revision !== link.revision);
  const token = link.path.slice('/share/'.length);
  checkPublic(await call('public', { token, anonymous: true }), detail, false);
  const stale = { id, revision: current.revision };
  const body = { include_notes: true };
  const conflict = 'Refresh sharing state';
  check((await call('staleIssue', stale)) === conflict);
  check((await call('staleConsent', { ...stale, body })) === conflict);
  const consent = await call('consent', { id, revision: link.revision, body });
  check(consent.include_notes && consent.revision !== link.revision && consent.path === link.path);
  checkPublic(await call('publicWithNotes', { token, anonymous: true }), detail, true);
  check((await call('staleRevoke', stale)) === conflict);
  const revoked = await call('revoke', { id, revision: consent.revision });
  check(revoked.path === null && !revoked.include_notes && revoked.revision !== consent.revision);
}

async function cleanUp(call, detail, tea) {
  const id = detail.id;
  await call('trash', { id, body: {} });
  const bin = await call('bin');
  check(bin.results.length === 1 && bin.results[0].id === id && bin.next === null);
  check((await call('badBinCursor', { query: '?cursor=bad' })) === 'Invalid cursor');
  await call('restore', { id, body: {} });
  const restored = await call('restored', { id });
  validateWheel(restored.wheel, true);
  check(isDeepStrictEqual(restored, detail));
  await call('discard', { id, body: {} });
  const invalid = await call('badConfirmation', { body: { ids: [true] } });
  check(isDeepStrictEqual(JSON.parse(invalid), { ids: ['Expected integer IDs.'] }));
  await call('purge', { body: { ids: [id] } });
  check(isDeepStrictEqual(await call('emptyBin'), { results: [], next: null }));
  const archived = await call('archive', { id: tea.id, body: { archive: true } });
  check(archived.archived_at && archived.id === tea.id);
  const page = await call('archived', { query: '?archived=true' });
  check(isDeepStrictEqual(page, { results: [archived], next: null }));
}

export async function exercise(call, login, stopDatabase) {
  check((await call('ready')).ready === true);
  const guest = await call('guest');
  check(guest.user === null && guest.csrf);
  const { wheel, leaf } = await readWheel(call);
  await login(guest.csrf);
  check((await call('member')).user.role === 'member');
  const tea = await createTea(call);
  const detail = await save(call, tea, wheel, leaf);
  await share(call, detail);
  await cleanUp(call, detail, tea);
  await call('logout', { body: {} });
  check((await call('loggedOut')).user === null);
  await stopDatabase();
  check(JSON.parse(await call('outage', { anonymous: true })).ready === false);
}
