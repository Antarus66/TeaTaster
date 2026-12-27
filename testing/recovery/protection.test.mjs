import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { confirmation, checkTea, exactDraft } from './lifecycle.mjs';

const version = 'b7d7282e-bd35-4d55-ae50-634eee45f723';
const row = { id: 8, entry_version: version };
const tea = { id: 3, name: 'Synthetic' };
const draft = { id: 'a', owner: 'member', revision: 3, notes: 'Honey' };

test('only the single reviewed entry and version are eligible for the destructive rehearsal', () => {
  const page = { results: [row], next: null };
  assert.deepEqual(confirmation(page, 8), { ids: [8], entry_versions: { 8: version } });
  assert.throws(() => confirmation(page, 9));
  assert.throws(() => confirmation({ ...page, next: 'more' }, 8));
  assert.throws(() => confirmation({ ...page, results: [row, { ...row, id: 9 }] }, 8));
  assert.throws(() => confirmation({ ...page, results: [{ id: 8 }] }, 8));
});

test('same receipt cannot conceal a duplicate or replaced inline tea', () => {
  checkTea([tea], tea);
  assert.throws(() => checkTea([tea, { ...tea, id: 4 }], tea));
  assert.throws(() => checkTea([{ ...tea, id: 4 }], tea));
});

test('a different account, revision, or pending state is not an unsaved draft recovery', () => {
  exactDraft([draft], draft);
  for (const change of [{ owner: 'other' }, { revision: 2 }, { pending: {} }, { notes: '' }]) {
    assert.throws(() => exactDraft([{ ...draft, ...change }], draft));
  }
});
