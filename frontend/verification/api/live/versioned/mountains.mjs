import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';

import { readCurrentWheelV2 } from '@/features/shell/services/wheel';
import { readPinnedWheelV2 } from '@/features/tasting/services/api';
import { api } from '@/shared/http';
import { publishedWheel, validateWheel } from '@/shared/models/wheel';
import { checkPublic } from '#verification/api/live/sharing.mjs';

const key = 'cloudy-mountains';

async function saveBoth(read, wheel, request) {
  let tracked;

  for (const tracking of [true, false]) {
    const prefix = tracking ? 'Cloud' : 'CloudLoose';
    const groups = tracking
      ? request.groups
      : request.groups.map(({ picks, intensities }) => ({ picks, intensities }));
    const body = { ...request, groups, tracking, draft_id: randomUUID() };
    const receipt = await read('save', prefix + 'Created', { body });
    assert.equal(receipt.draft_id, body.draft_id);
    assert.deepEqual(await read('save', prefix + 'Replay', { body }), receipt);
    const detail = await read('detail', prefix + 'Review', { id: receipt.id });
    assert.deepEqual(detail.wheel, wheel);
    assert.equal(detail.tracking, tracking);
    assert.deepEqual(detail.groups[0].intensities, groups[0].intensities);
    assert.deepEqual(detail.groups[0].picks, groups[0].picks);

    if (tracking) {
      tracked = detail;
      await read('save', 'cloudConflict', { body: { ...body, rating: 3 } });
    }
  }

  return tracked;
}

async function otherAccount({ call, read, login, owner, id }) {
  await read('leave', 'CloudLeave');
  await login((await read('session', 'CloudGuest')).csrf, undefined, 'google');
  const review = await call('otherTerms');
  const { kind, locale, version, digest } = review.documents[0];
  await call('otherAgreement', { body: { kind, locale, version, digest, accepted: true } });
  const other = (await read('session', 'OtherMember')).user;
  assert.ok(other.id && other.id !== owner);
  await read('detail', 'cloudOther', { id });
  await read('leave', 'OtherLeave');
  await login((await read('session', 'OtherGuest')).csrf);
  assert.equal((await read('session', 'CloudReturn')).user.id, owner);
}

export async function checkMountains({
  call,
  catalog,
  read,
  login,
  owner,
  wheel,
  original,
  cup,
  body,
}) {
  const option = wheel.alternatives.find((item) => item.key === key);
  const id = option.id;
  assert.notEqual(id, wheel.id);
  assert.deepEqual(option, {
    id,
    key,
    style: key,
    name: 'Cloudy Mountains',
    artwork_version: 1,
    composition: 'TeaWheel',
    premium: false,
  });
  const pinned = (name) => call(name, { id, service: () => readPinnedWheelV2(api, id) });
  const current = (name) => call(name, { service: readCurrentWheelV2 });
  const cloud = publishedWheel(await pinned('v2Mountains'));
  assert.equal(cloud.revision, 4);
  assert.equal(cloud.id, id);
  assert.deepEqual({ id, ...cloud.edition }, option);
  assert.deepEqual(cloud.root, cup.root);
  assert.equal(validateWheel(cloud, true).size, 136);
  const fruit = cloud.root.children[3];
  const lychee = original.root.children[3].children.find((node) => node.en === 'Lychee');
  const draft = { ...body, wheel: id, draft_id: randomUUID() };

  for (const [variant, node] of [
    ['cloudFamily', fruit],
    ['cloudGroup', fruit.children[0]],
    ['cloudForeign', lychee],
  ]) {
    await read('save', variant, { body: { ...draft, groups: [{ number: 1, picks: [node.id] }] } });
  }

  await catalog(key, true);
  const { alternatives, previews, ...primary } = await current('v2DefaultMountains');
  assert.deepEqual(primary, cloud);
  assert.deepEqual(alternatives, wheel.alternatives);
  assert.deepEqual(previews, wheel.previews);
  const detail = await saveBoth(read, cloud, draft);
  await otherAccount({ call, read, login, owner, id: detail.id });
  const grant = { id: detail.id, capture: true };
  const permission = await read('grant', 'CloudPrivate', grant);
  const issued = await read('change', 'CloudOn', {
    ...grant,
    ifMatch: permission.etag,
    body: { enabled: true },
  });
  const visitor = { token: issued.data.path.slice(7), anonymous: true };
  checkPublic(await read('public', 'CloudVisitor', visitor), detail, false);

  for (const [choice, name] of [
    ['shino', 'v2DefaultShino'],
    ['room', 'v2DefaultRoom'],
  ]) {
    await catalog(choice, true);
    const result = await current(name);
    assert.equal(result.edition.key, choice);
    assert.equal(result.id, alternatives.find((entry) => entry.key === choice).id);
  }

  await catalog(wheel.edition.key, false);
  assert.deepEqual(await current('v2MountainsOff'), {
    ...wheel,
    alternatives: alternatives.filter((entry) => entry.key !== key),
  });
  assert.deepEqual(await pinned('v2MountainsHidden'), cloud);
  assert.deepEqual(await read('detail', 'CloudHidden', { id: detail.id }), detail);
  checkPublic(await read('public', 'CloudPinned', visitor), detail, false);
  await read('change', 'CloudOff', { ...grant, ifMatch: issued.etag, body: { enabled: false } });
  await read('public', 'cloudRevoked', visitor);
  await catalog(wheel.edition.key, true);
  assert.deepEqual(await current('v2Restored'), wheel);
}
