import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { publishedWheel, validateWheel } from '@/shared/models/wheel';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import { envelope, self, root } from '#verification/api/live/negotiated/controls.mjs';
import { checkPublic } from '#verification/api/live/sharing.mjs';
import { compose } from '#verification/api/stack.mjs';

// Exercise the same staff operations as the catalog, on the isolated test database only.
function configure(project, ...changes) {
  const commands = [
    'from tea.models import Wheel, WheelVersion',
    'from tea.features.wheels.services import choose_default, publish_wheel, set_availability',
    'wheel = Wheel.objects.get(key="citrus")',
    ...changes,
  ];
  return compose(project, [
    'exec',
    '-T',
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    commands.join('; '),
  ]);
}

async function offer(project, call, initial) {
  const edition = {
    key: 'citrus',
    name: 'Citrus',
    style: 'citrus',
    artwork_version: 1,
    composition: 'TeaWheel',
    premium: false,
  };
  assert.ok(initial.alternatives.some((item) => item.key === edition.key));
  const menu = publishedWheel(await call('citrusAlternative'));
  assert.equal(menu.id, initial.id);
  const option = menu.alternatives.find((item) => item.key === edition.key);
  assert.deepEqual(option, { id: option.id, ...edition });
  const id = option.id;
  const links = self(root + 'wheels/' + id + '/');
  const wheel = publishedWheel(await call('citrusPinned', { id }));
  assert.deepEqual(wheel.edition, edition);
  assert.equal(wheel.revision, 5);
  assert.deepEqual(validateWheel(wheel, true), validateWheel(initial, true));
  assert.equal(wheel.root.children.length, 16);
  assert.equal(wheel.root.children.flatMap((family) => family.children).length, 44);
  assert.deepEqual(
    envelope(await call('vendor-citrusPinned', { id, accept: vendor }), links),
    wheel,
  );
  await configure(project, 'choose_default(wheel.pk)');
  const current = publishedWheel(await call('citrusDefault'));
  assert.deepEqual(current, { ...wheel, alternatives: menu.alternatives, previews: menu.previews });
  assert.deepEqual(
    envelope(await call('vendor-citrusDefault', { accept: vendor }), links),
    current,
  );
  return wheel;
}

async function save(call, wheel, original) {
  const choices = wheel.root.children[3].children[0];
  const mandarin = choices.children.find((note) => note.en === 'Mandarin').id;
  const tea = (await call('citrusTeas')).results[0].id;
  const body = {
    draft_id: randomUUID(),
    tea,
    wheel: wheel.id,
    started_at: '2026-03-07T08:09:10Z',
    tracking: true,
    notes: 'Private Citrus notes',
    groups: [
      { number: 2, picks: [mandarin], intensities: { [mandarin]: 4 } },
      { number: 4, picks: [mandarin] },
    ],
  };
  const foreign = original.root.children[3].children.find((note) => note.en === 'Lychee');

  for (const [name, node] of [
    ['citrusSubgroup', choices],
    ['citrusForeign', foreign],
  ]) {
    await call(name, { body: { ...body, groups: [{ number: 1, picks: [node.id] }] } });
  }

  const receipt = await call('citrusSave', { body });
  assert.equal(receipt.draft_id, body.draft_id);
  assert.ok(receipt.id > 0);
  assert.deepEqual((await call('vendor-citrusReplay', { body, accept: vendor })).data, receipt);
  return { id: receipt.id, groups: body.groups };
}

export async function exerciseCitrus(project, call, initial, original) {
  const wheel = await offer(project, call, initial);
  const { id, groups } = await save(call, wheel, original);
  // Withdraw Citrus only after restoring the initial publication's wheel.
  assert.ok(Number.isSafeInteger(initial.id) && initial.id > 0);
  const invalid = await configure(
    project,
    'publish_wheel(wheel.pk)',
    `choose_default(Wheel.objects.get(current_id=${initial.id}).pk)`,
    'set_availability(wheel.pk, False)',
    'invalid = WheelVersion.objects.create(edition=wheel.edition, root=wheel.current.root, revision=2)',
    'print(invalid.pk)',
  );
  const invalidId = Number(invalid.split('\n').at(-1));
  assert.ok(invalidId > 0);
  await call('citrusMismatched', { id: invalidId });
  assert.deepEqual(await call('citrusWithdrawn'), {
    ...initial,
    alternatives: initial.alternatives.filter((item) => item.key !== 'citrus'),
  });
  assert.deepEqual(await call('citrusHistorical', { id: wheel.id }), wheel);
  const detail = await call('citrusOwner', { id });
  assert.deepEqual(detail.wheel, wheel);
  assert.deepEqual(
    detail.groups.map(({ number, picks, intensities }) => ({
      number,
      picks,
      ...(intensities && { intensities }),
    })),
    groups,
  );
  assert.deepEqual((await call('vendor-citrusOwner', { id, accept: vendor })).data, detail);
  await call('citrusDenied', { id, anonymous: true });
  const grant = await call('citrusGrant', { id, capture: true });
  const issued = await call('citrusIssue', {
    id,
    body: { enabled: true },
    ifMatch: grant.etag,
    capture: true,
  });
  const visitor = { token: issued.data.path.slice('/share/'.length), anonymous: true };
  checkPublic(await call('citrusPublic', visitor), detail, false);
  checkPublic(
    envelope(await call('vendor-citrusPublic', { ...visitor, accept: vendor }), {}),
    detail,
    false,
  );
  await call('citrusRevoke', { id, body: { enabled: false }, ifMatch: issued.etag });
  await call('citrusRevoked', visitor);
}
