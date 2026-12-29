import { strict as assert } from 'node:assert';

import { readCurrentWheelV2 } from '@/features/shell/services/wheel';
import {
  readPinnedWheelV2,
  readCurrentWheelV2 as tastingWheelV2,
} from '@/features/tasting/services/api';
import { api } from '@/shared/http';
import { publishedWheel, validateWheel } from '@/shared/models/wheel';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import { session } from '#verification/api/live/negotiated/controls.mjs';
import { checkOrder } from '#verification/api/live/versioned/order.mjs';
import { exerciseCitrus } from '#verification/api/live/versioned/citrus.mjs';
import { exerciseNegotiation } from '#verification/api/live/negotiated/scenarios.mjs';
import {
  emptyAccount,
  populatedAccount,
  unavailableAccount,
} from '#verification/api/live/negotiated/account.mjs';
import { dismissal, registration } from '#verification/api/live/negotiated/registration.mjs';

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
  const wheel = publishedWheel(await call('v2Current', { service: readCurrentWheelV2 }));
  assert.throws(() => publishedWheel({ ...wheel, root: null }));
  assert.throws(() => publishedWheel({ ...wheel, revision: undefined }));
  const leaves = validateWheel(wheel, true);
  const leaf = lemonId(wheel.root.children);
  check(leaves.has(leaf));
  const id = wheel.id;
  assert.deepEqual(await call('v2CurrentTasting', { service: tastingWheelV2 }), wheel);
  const pinned = await call('v2Pinned', { id, service: () => readPinnedWheelV2(api, id) });
  const { alternatives, previews, ...defaultWheel } = wheel;
  assert.deepEqual(publishedWheel(pinned), defaultWheel);
  assert.deepEqual(defaultWheel.edition, {
    key: 'shino',
    name: 'Shino',
    style: 'shino',
    artwork_version: 1,
  });
  assert.equal(defaultWheel.revision, 1);
  const glazed = alternatives.find((item) => item.key === 'minimal');
  const cup = publishedWheel(
    await call('v2Glazed', { id: glazed.id, service: () => readPinnedWheelV2(api, glazed.id) }),
  );
  assert.deepEqual(cup.edition, {
    key: 'minimal',
    name: 'Glazed Cup',
    style: 'minimalist',
    artwork_version: 2,
  });
  assert.equal(cup.revision, 3);
  assert.equal(leaves.size, 136);
  const families = cup.root.children;
  assert.equal(families.length, 16);
  assert.equal(families.flatMap((family) => family.children).length, 44);
  const fruit = families[3];
  assert.deepEqual([fruit.en, fruit.color], ['Fresh fruit', '#ddb16d']);
  assert.deepEqual(
    fruit.children.flatMap((group) => group.children.map((n) => n.en)),
    [
      'Bergamot',
      'Lemon',
      'Mandarin',
      'Apple',
      'Pear',
      'Apricot',
      'Cherry',
      'Peach',
      'Raspberry',
      'Strawberry',
      'Mango',
      'Pineapple',
    ],
  );

  // The disposable catalog publishes Minimalist v1 immediately before its successor.
  const original = publishedWheel(
    await call('v2OriginalMinimalist', {
      id: glazed.id - 1,
      service: () => readPinnedWheelV2(api, glazed.id - 1),
    }),
  );
  assert.deepEqual(original.edition, { ...cup.edition, artwork_version: 1 });
  assert.equal(original.revision, 1);
  const previous = validateWheel(original, true);
  assert.equal(previous.size, 144);
  assert.ok([...leaves].every((key) => previous.has(key)));
  assert.equal(lemonId(original.root.children), leaf);
  assert.deepEqual(previews, ['brush', 'ripple', 'folds']);
  assert.equal(alternatives.length, 6);
  assert.deepEqual(
    alternatives.find((item) => item.key === 'minimal'),
    { id: cup.id, ...cup.edition },
  );

  for (const [key, name, style, scenario] of [
    ['room', 'Tea Room', 'classic', 'v2Room'],
    ['shino', 'Shino', 'shino', 'v2Shino'],
    ['lotus', 'Lotus folio', 'lotus', 'v2Lotus'],
  ]) {
    const option = alternatives.find((entry) => entry.key === key);
    const target = publishedWheel(
      await call(scenario, {
        id: option.id,
        service: () => readPinnedWheelV2(api, option.id),
      }),
    );
    assert.deepEqual(target.edition, { key, name, style, artwork_version: 1 });
    assert.deepEqual(option, { id: target.id, ...target.edition });
    assert.equal(target.alternatives, undefined);
    assert.equal(validateWheel(target, true).size, key === 'shino' ? 136 : 142);
    assert.equal(lemonId(target.root.children), leaf);

    if (key === 'shino') {
      assert.equal(target.root.children.length, 16);
      const groups = target.root.children.flatMap((row) => row.children);
      assert.equal(groups.length, 44);
      assert.equal(target.root.children[3].children.flatMap((row) => row.children).length, 12);

      for (const id of validateWheel(target, true)) assert.ok(leaves.has(id));
    }
  }

  // Hidden and retired publications may follow the visible catalog IDs.
  const missing = 2147483647;
  const historic = await call('v2Historic', { id: 1 });
  publishedWheel(historic);
  await call('headV2Current');
  await call('headV2Pinned', { id });
  await call('v2WheelOptions');
  await call('v2WheelMethod', { id });
  await call('v2CurrentFormat', { accept: 'text/html' });
  await call('v2PinnedFormat', { id, accept: 'application/xml' });
  await call('v2MissingPinned', { id: missing });
  await call('headV2Missing', { id: missing });
  return { wheel, leaf, original, cup, legacy: publishedWheel(historic) };
}

export async function exercise(
  call,
  login,
  { project, removeFixtures, stopDatabase, seedTeas, seedNotice, retire, changeAccess, catalog },
) {
  check((await call('ready')).ready === true);
  await call('headReady');
  await call('swagger');
  await call('redoc');
  const read = resourceReader(call);
  const guest = await denialCases(read);
  const { wheel, leaf, original, cup, legacy } = await readWheel(call);
  await checkOrder(project, call, wheel);
  await call('termsGuest');
  await call('rightsGuest');
  await login(guest.csrf);
  await registration(call);
  await emptyAccount(call, login);
  await seedTeas();
  const member = await exerciseResources(read, login, wheel, leaf, retire, original, {
    legacy,
    cup,
    call,
    catalog,
  });
  await exerciseNegotiation(call, login, member, wheel, leaf);
  await exerciseCitrus(project, call, wheel, original);
  check(member.user.premium_styles === false);

  for (const [action, label] of [
    ['grant', 'Granted'],
    ['revoke', 'Revoked'],
    ['admin', 'Admin'],
  ]) {
    await changeAccess(action, member.user.id);
    const expected = {
      ...member.user,
      premium_styles: action === 'grant',
      role: action === 'admin' ? 'admin' : 'member',
    };
    assert.deepEqual((await read('session', label)).user, expected);
    session(await call('vendor-' + label, { accept: vendor }), expected);
  }

  // The protected admin fixture cannot exercise ordinary member erasure.
  await changeAccess('member', member.user.id);
  const replacement = await populatedAccount(call, login, member.user);
  await seedNotice(replacement);
  await dismissal(call);
  await removeFixtures(replacement);
  await unavailableAccount(call);
  await read('session', 'unavailable');
  await call('v2MissingCurrent');
  await stopDatabase();
  check(JSON.parse(await call('outage', { anonymous: true })).ready === false);
  await call('headOutage', { anonymous: true });
}
