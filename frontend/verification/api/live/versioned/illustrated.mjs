import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { publishedWheel, validateWheel } from '@/shared/models/wheel';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import { checkPublic } from '#verification/api/live/sharing.mjs';
import { compose } from '#verification/api/stack.mjs';

const examples = [
  ['ink-currents', 'brush', 7],
  ['ripple-pools', 'ripple', 8],
  ['mountain-fan', 'folds', 9],
  ['lotus', 'lotus', 6],
  ['First', 'brush', 10],
  ['Second', 'brush', 10],
  ['Pools', 'ripple', 11],
  ['Fan', 'folds', 12],
  ['Flowers', 'lotus', 13],
];

async function seed(project) {
  const commands = [
    'from tea.features.wheels.services.named import assign_wheel',
    'from tea.features.wheels.queries import catalog_version',
    'from tea.features.wheels.models import Composition',
    'from uuid import uuid4',
    'version = Composition.objects.get(pk="TeaRoom").current_id',
    'def create(name,design): return assign_wheel(actor="1",operation=uuid4(),name=name,design=design,collection="TeaRoom",composition_version=version,catalog=catalog_version()).pk',
    'print([create(n,d) for n,d in ' +
      JSON.stringify(examples.slice(4).map(([name, design]) => [name, design])) +
      '])',
  ];
  const out = await compose(project, [
    'exec',
    '-T',
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    commands.join('\n'),
  ]);
  return JSON.parse(out.trim().split('\n').at(-1));
}

export async function illustrated(project, call, initial, leaf) {
  const tea = (await call('illustratedTeas')).results[0].id;
  const additional = await seed(project);
  assert.equal(new Set(additional).size, 5);

  for (const [name, style, revision] of examples) {
    const room = revision >= 10;
    const id = room ? additional.shift() : initial.alternatives.find((row) => row.key === name).id;
    const wheel = publishedWheel(await call(name + 'Pinned', { id }));
    assert.equal(wheel.revision, revision);
    assert.equal(wheel.id, id);
    assert.equal(wheel.edition.premium, true);
    assert.equal(wheel.edition.style, style);
    assert.equal(wheel.edition.composition, room ? 'TeaRoom' : 'TeaWheel');

    if (room) assert.equal(wheel.edition.name, name);

    assert.equal(validateWheel(wheel, true).size, room ? 142 : 136);
    assert.deepEqual((await call('vendor-' + name + 'Pinned', { id, accept: vendor })).data, wheel);
    const body = {
      draft_id: randomUUID(),
      wheel: id,
      tea,
      started_at: '2026-03-07T08:09:10Z',
      tracking: true,
      notes: 'Private tasting',
      groups: [{ number: 1, picks: [leaf], intensities: { [leaf]: 4 } }],
    };
    const receipt = await call(name + 'Save', { body });

    if (process.env.TEA_TEST_FLAGS !== 'on') continue;

    assert.equal(receipt.draft_id, body.draft_id);
    assert.deepEqual(
      (await call('vendor-' + name + 'Replay', { body, accept: vendor })).data,
      receipt,
    );
    await call(name + 'Conflict', { body: { ...body, wheel: initial.id } });
    const target = { id: receipt.id };
    const detail = await call(name + 'Owner', target);
    assert.deepEqual(detail.wheel, wheel);
    const grant = await call(name + 'Grant', { ...target, capture: true });
    const issued = await call(name + 'Issue', {
      ...target,
      body: { enabled: true },
      ifMatch: grant.etag,
      capture: true,
    });
    const visitor = { token: issued.data.path.slice('/share/'.length), anonymous: true };
    checkPublic(await call(name + 'Public', visitor), detail, false);
    await call(name + 'Revoke', { ...target, body: { enabled: false }, ifMatch: issued.etag });
    await call(name + 'Revoked', visitor);
  }
}
