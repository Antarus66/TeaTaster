// Check the reviewed map against both candidates without executing any requests.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { plan } from '../../frontend/verification/api/coverage.mjs';
import { operations } from '../../frontend/src/shared/http/validation/validators.mjs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const schema = read('../../frontend/src/shared/types/schema.ts');
const original = JSON.parse(read('../backend/reference/schema.json'));
const dual = read(
  '../../openspec/changes/archive/2026-12-27-drive-api-workflows-with-hypermedia/implementation.md',
).split('\n');
const ready = 'GET /api/v1/ready/';
const dismissal = 'POST /api/v2/account/terms/dismissals/';
const key = ({ method, path }) => method + ' ' + path;
const current = new Set(operations.map(key));
const overlap = current.has('GET /api/v1/session/');
const prior = Object.entries(original.paths).flatMap(([path, resource]) =>
  Object.keys(resource)
    .filter((name) => /^(get|post|patch|delete|put)$/.test(name))
    .map((name) => name.toUpperCase() + ' ' + path),
);
const [historicalMap, accountMap] = read('inventory.md').split(
  '## Account operations added after retirement',
);
function entries(section) {
  return section
    .split('\n')
    .filter((line) => line.startsWith('| `') && line.includes('/api/v2/'))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((field) => field.trim().replaceAll('`', '')),
    );
}
const rows = entries(historicalMap);
const [accountSection, membershipSection] = accountMap.split('## Membership operations added after retirement');
const accounts = entries(accountSection);
const memberships = entries(membershipSection.split('## Caller and distribution review')[0]);

function check(table, added = accounts, membership = memberships) {
  const sources = table.map(([source]) => source).filter((source) => source !== 'New');
  const legacy = prior.filter((item) => item !== ready);
  assert.deepEqual(sources.sort(), legacy.sort());
  assert.equal(table.length, 23);
  const targets = new Set(table.map(([, target]) => target));
  assert.equal(targets.size, 20);
  assert.equal(added.length, 14);
  for (const [route, owner, name] of added) {
    assert.ok(owner && route.includes(' /api/v2/account/'));
    assert.ok(!targets.has(route), 'Duplicate operation ' + route);
    const probe = plan.find((item) => item.name === name);
    assert.ok(probe && probe.status < 300, 'Missing success case ' + name);
    assert.equal(key(probe), route);
    if (route === dismissal) {
      assert.equal(name, 'dismissNotice');
      assert.equal(probe.status, 204);
      assert.equal(probe.outcome, 'empty');
    }
    targets.add(route);
  }
  assert.equal(membership.length, 23);
  for (const [route, owner, name] of membership) {
    assert.equal(owner, 'memberships');
    assert.match(route, /^\w+ \/api\/v2\/(?:admin\/memberships\/|membership)/);
    assert.ok(!targets.has(route), 'Duplicate operation ' + route);
    const probe = plan.find((item) => item.name === name);
    assert.ok(probe && probe.status < 300, 'Missing success case ' + name);
    assert.equal(key(probe), route);
    targets.add(route);
  }
  assert.deepEqual(current, new Set([ready, ...targets, ...(overlap ? sources : [])]));

  for (const [source, target, owner, oldCase, caseName] of table) {
    assert.ok(owner);
    const cases = [
      [oldCase, source],
      [caseName, target],
    ];
    for (const [name, route] of cases) {
      if (route === 'New') continue;

      const [method, path] = route.split(' ');
      const historical = dual.some(
        (line) =>
          line.startsWith('| ' + method + ' | ' + path + ' | ') &&
          line.split(/[\s,]+/).includes(name),
      );
      assert.ok(historical, 'Missing dual-run evidence for ' + name);

      if (!overlap && route === source) continue;

      const probe = plan.find((item) => item.name === name);
      assert.ok(probe && probe.status < 300, 'Missing success case ' + name);
      assert.equal(key(probe), route);
    }
  }
}

test('map contains every historical product method and every active replacement', () => {
  check(rows);
  const typed = new Set();
  for (const [, path, block] of schema.matchAll(/^  '([^']+)': \{([\s\S]*?)^  \};/gm)) {
    for (const [, method] of block.matchAll(/^    (\w+): operations\[/gm)) {
      typed.add(method.toUpperCase() + ' ' + path);
    }
  }
  assert.deepEqual(typed, current);
  const active = plan.filter((item) => item.outcome === 'valid' || item.outcome === 'empty');
  assert.deepEqual(new Set(active.map(key)), current);
});

test('rejects gaps, duplicated legacy operations and wrong live case bindings', () => {
  assert.throws(() => check(rows, accounts, memberships.slice(1)));
  assert.throws(() => check(rows, accounts, [memberships[1], ...memberships.slice(1)]));
  const wrongMembership = structuredClone(memberships);
  wrongMembership[0][2] = memberships[1][2];
  assert.throws(() => check(rows, accounts, wrongMembership));
  assert.throws(() => check(rows.slice(1)));
  assert.throws(() => check([rows[1], ...rows.slice(1)]));
  const changed = structuredClone(rows);
  changed[0][4] = changed[1][4];
  assert.throws(() => check(changed));
});

test('requires distinct account operations with matching live cases', () => {
  assert.throws(() => check(rows, accounts.slice(1)));
  assert.throws(() => check(rows, [accounts[1], ...accounts.slice(1)]));
  const changed = structuredClone(accounts);
  changed[0][2] = accounts[1][2];
  assert.throws(() => check(rows, changed));
});

test('notice dismissal requires its own first successful request', () => {
  const others = accounts.filter(([route]) => route !== dismissal);
  assert.throws(() => check(rows, others));
  for (const name of ['vendor-acceptTerms', 'dismissAgain', 'dismissStale']) {
    assert.throws(() => check(rows, [...others, [dismissal, 'account', name]]));
  }
});
