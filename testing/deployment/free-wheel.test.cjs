'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { expectedChoices, checkRendered } = require('./free-wheel.cjs');

function sample(composition = 'TeaWheel') {
  const branch = (ring, count) => ({
    kind: 'category',
    ring,
    children: Array.from({ length: count }, (_, index) => ({ kind: 'leaf', id: ring + index })),
  });
  const children =
    composition === 'TeaRoom'
      ? [branch('outer', 120), branch('taste', 10), branch('character', 12)]
      : [branch('outer', 128)];
  const wheel = { id: 8, revision: 14, edition: { composition }, root: { children } };
  const draft = { wheel, picks: { outer0: [] } };
  const saved = { wheel: structuredClone(wheel), groups: [{ picks: ['outer0'] }] };
  const shared = structuredClone(saved);
  delete shared.wheel.id;
  delete shared.wheel.edition;
  return { draft, saved, shared };
}

test('published composition determines the complete expected ring membership', () => {
  for (const [composition, size] of [
    ['TeaRoom', 142],
    ['TeaWheel', 128],
  ]) {
    const { draft, saved, shared } = sample(composition);
    const choices = expectedChoices(draft, saved, shared);
    assert.equal(choices.length, size);
    assert.deepEqual(
      choices.filter((choice) => choice.selected === 'true'),
      [{ id: 'outer0', ring: 'outer', selected: 'true' }],
    );
    checkRendered(choices, choices.toReversed());
  }
});

test('an obsolete 136-aroma wheel fails even when every response agrees', () => {
  const { draft, saved, shared } = sample();
  for (const { wheel } of [draft, saved, shared]) {
    const leaves = wheel.root.children[0].children;
    for (let index = 128; index < 136; index++) leaves.push({ kind: 'leaf', id: 'outer' + index });
  }
  assert.throws(() => expectedChoices(draft, saved, shared), assert.AssertionError);
});

test('missing, extra, repeated, moved or deselected entries fail a public read', () => {
  const { draft, saved, shared } = sample();
  const expected = expectedChoices(draft, saved, shared);
  const [lemon, ...others] = expected;
  for (const actual of [
    others,
    [...expected, { ...lemon, id: 'extra' }],
    [others[0], ...others],
    [{ ...lemon, ring: 'taste' }, ...others],
    [{ ...lemon, selected: 'false' }, ...others],
  ])
    assert.throws(() => checkRendered(expected, actual), assert.AssertionError);
});

test('wrong saved edition, substituted public node or changed picks fail before rendering', () => {
  for (const change of [
    ({ saved }) => saved.wheel.id++,
    ({ shared }) => shared.wheel.revision++,
    ({ shared }) => {
      shared.wheel.root.children[0].children[1].id = 'replacement';
    },
    ({ shared }) => {
      shared.groups[0].picks = [];
    },
    ({ draft }) => {
      draft.picks = { outer1: [] };
    },
  ]) {
    const example = sample();
    change(example);
    const { draft, saved, shared } = example;
    assert.throws(() => expectedChoices(draft, saved, shared), assert.AssertionError);
  }
});
