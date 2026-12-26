import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';

import { saveTasting } from '@/features/tasting/services/saveTasting';
import { validateWheel } from '@/shared/models/wheel';

function confirmation(page, id) {
  assert.equal(page.next, null);
  assert.equal(page.results.length, 1);
  const [entry] = page.results;
  assert.equal(entry.id, id);
  assert.match(entry.entry_version, /^[0-9a-f-]{36}$/);
  return Object.freeze({
    ids: Object.freeze([id]),
    entry_versions: Object.freeze({ [id]: entry.entry_version }),
  });
}

export async function retryPending(call, owner, body, stage) {
  const acknowledgements = [];
  const draft = { id: body.draft_id, owner, pending: body, revision: 3 };
  let receipt;
  const result = await saveTasting(draft, {
    request: async (path, pending) => {
      if (path === 'session/') return call(stage === 'save' ? 'saveOwner' : 'confirmOwner');

      assert.equal(path, 'tastings/');
      assert.equal(pending, body);
      receipt = await call(stage, { body: pending });
      return receipt;
    },
    acknowledge: async (...args) => acknowledgements.push(args),
    edit: () => assert.fail('Unexpected pending rewrite'),
    refresh: () => assert.fail('Unexpected owner change'),
  });
  assert.equal(result, 'saved');
  assert.deepEqual(acknowledgements, [[draft.id, 3, receipt.id]]);
  return receipt;
}

async function replayInline(call, tea, body) {
  const pending = { ...body, draft_id: randomUUID(), inline: { type: tea.type, name: 'Evening' } };
  delete pending.tea;
  const receipt = await call('inlineSave', { body: pending });
  assert.equal(receipt.draft_id, pending.draft_id);
  await call('inlineTrash', { id: receipt.id, body: {} });
  await call('inlinePurge', { body: confirmation(await call('inlineBin'), receipt.id) });
  assert.deepEqual(await call('inlineReplay', { body: pending }), receipt);
  const page = await call('inlineTeas');
  assert.equal(page.next, null);
  assert.deepEqual(
    page.results.map((row) => row.name),
    ['Evening', 'Morning'],
  );
}

export async function history(call, { detail, body, receipt }, tea, owner) {
  const { id } = detail;
  await call('hiddenRestore', { id });
  await call('trash', { id, body: {} });

  for (const name of [
    'hiddenDetail',
    'hiddenCorrection',
    'hiddenGrant',
    'hiddenIssue',
    'hiddenConsent',
    'hiddenRevoke',
    'hiddenTrash',
  ]) {
    await call(name, { id });
  }

  const original = confirmation(await call('bin'), id);
  assert.equal(await call('badBinCursor', { query: '?cursor=bad' }), 'Invalid cursor');
  await call('restore', { id, body: {} });
  const restored = await call('restored', { id });
  validateWheel(restored.wheel, true);
  assert.deepEqual(restored, detail);
  await call('discard', { id, body: {} });
  const secondBin = await call('secondBin');
  const current = confirmation(secondBin, id);
  assert.notDeepEqual(current, original);
  const invalid = await call('badConfirmation', { body: { ids: [true] } });
  assert.deepEqual(JSON.parse(invalid), { ids: ['Expected integer IDs.'] });
  const unpaired = await call('unpairedConfirmation', { body: { ids: [id] } });
  assert.deepEqual(JSON.parse(unpaired), {
    entry_versions: ['Expected a version for each distinct ID.'],
  });
  const conflict = await call('staleConfirmation', { body: original });
  assert.equal(conflict, 'Trash entry changed. Review trash again.');
  assert.deepEqual(await call('retainedEntry'), secondBin);
  await call('purge', { body: current });
  assert.deepEqual(await call('emptyBin'), { results: [], next: null });
  assert.deepEqual(await retryPending(call, owner, body, 'purgedReplay'), receipt);
  const changed = await call('purgedConflict', { body: { ...body, rating: 1 } });
  assert.equal(changed, 'Draft already saved with different content');
  await replayInline(call, tea, body);
  const timeline = await call('emptyHistory');
  assert.equal(timeline.total, 0);
  assert.deepEqual(timeline.results, []);
}
