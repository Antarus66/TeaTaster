'use strict';

const assert = require('node:assert/strict');

// Reviewed stock compositions in the disposable database. Do not infer the
// expected size from either the anonymous response or the rendered elements.
const rings = {
  TeaWheel: { outer: 136 },
  TeaRoom: { outer: 120, taste: 10, character: 12 },
};

function expectedChoices(draft, saved, shared) {
  const { wheel } = draft;
  assert.equal(saved.wheel.id, wheel.id);
  assert.deepEqual(saved.wheel.edition, wheel.edition);
  assert.equal(saved.wheel.revision, wheel.revision);
  assert.equal(shared.wheel.revision, wheel.revision);
  assert.deepEqual(saved.wheel.root, wheel.root);
  assert.deepEqual(shared.wheel.root, wheel.root);
  assert.deepEqual(shared.groups, saved.groups);

  const selected = Object.keys(draft.picks).sort();
  assert.deepEqual(saved.groups.flatMap((group) => group.picks).sort(), selected);

  const choices = [];
  const counts = {};
  function visit(parent, ring = 'outer') {
    for (const child of parent.children) {
      if (child.kind === 'category') {
        visit(child, child.ring || ring);
      } else {
        assert.equal(child.kind, 'leaf');
        assert.ok(child.id);
        choices.push({ id: child.id, ring, selected: String(selected.includes(child.id)) });
        counts[ring] = (counts[ring] || 0) + 1;
      }
    }
  }
  visit(wheel.root);
  assert.deepEqual(counts, rings[wheel.edition.composition]);
  const ids = new Set(choices.map((choice) => choice.id));
  assert.equal(ids.size, choices.length);
  assert.ok(selected.every((id) => ids.has(id)));
  return choices;
}

function checkRendered(expected, rendered) {
  const byId = (a, b) => a.id.localeCompare(b.id);
  assert.deepEqual(rendered.toSorted(byId), expected.toSorted(byId));
}

module.exports = { expectedChoices, checkRendered };
