import { strict as assert } from 'node:assert';
import { readCurrentWheel, readCurrentWheelV2 } from '@/features/shell/services/wheel';
import {
  readCurrentWheel as tastingCurrent,
  readCurrentWheelV2 as tastingCurrentV2,
  readPinnedWheel,
  readPinnedWheelV2,
} from '@/features/tasting/services/api';
import { api, navigate } from '@/shared/http';
import { publishedWheel } from '@/shared/models/wheel';
import { compose } from '#verification/api/stack.mjs';

function configure(project, ...edits) {
  const commands = [
    'from tea.models import Wheel, Head',
    'from tea.features.wheels.services import reorder_choices, set_availability',
    'ids = {w.key:str(w.pk) for w in Wheel.objects.all()}',
    ...edits,
  ];
  return compose(project, [
    'exec',
    '-T',
    'api',
    'python',
    'manage.py',
    'shell',
    '-c',
    commands.join('\n'),
  ]);
}

async function current(call, stage, expected) {
  for (const [client, plain, negotiated] of [
    ['Shell', readCurrentWheelV2, readCurrentWheel],
    ['Tasting', tastingCurrentV2, tastingCurrent],
  ]) {
    const name = 'order' + stage + client;
    const raw = await call(name, { service: plain });
    const unwrapped = await call('vendor-' + name, { service: negotiated, unwrap: true });
    assert.deepEqual(publishedWheel(raw), expected);
    assert.deepEqual(publishedWheel(unwrapped), expected);
  }
}

export async function checkOrder(project, call, initial) {
  await call('vendor-orderSession', { service: () => navigate('v2_session') });
  await current(call, 'Initial', initial);
  const { alternatives, previews, ...primary } = initial;
  assert.deepEqual(
    alternatives.map((option) => option.key),
    [
      'shino',
      'minimal',
      'room',
      'lotus',
      'cloudy-mountains',
      'citrus',
      'ink-currents',
      'ripple-pools',
      'mountain-fan',
    ],
  );
  assert.deepEqual(previews, []);
  const [shino, cup, room, lotus, cloud, citrus, ink, ripple, fan] = alternatives;
  const reordered = {
    ...initial,
    alternatives: [citrus, ripple, shino, lotus, room, cloud, ink, cup, fan],
    previews: [],
    premium_order: ['ripple-pools', 'lotus', 'ink-currents', 'minimal', 'mountain-fan'],
  };
  assert.throws(() => publishedWheel({ ...initial, alternatives: [shino, shino] }), /wheel option/);
  assert.throws(
    () => publishedWheel({ ...initial, previews: ['brush', 'brush'] }),
    /wheel previews/,
  );

  for (const invalid of [
    ['lotus'],
    ['ink-currents', 'lotus', 'ripple-pools', 'minimal', 'mountain-fan'],
    ['ripple-pools', 'lotus', 'ink-currents', 'minimal', 'ink-currents'],
  ]) {
    assert.throws(
      () => publishedWheel({ ...reordered, premium_order: invalid }),
      /premium wheel order/,
    );
  }

  try {
    await configure(
      project,
      'assert Head.objects.get().picker_order == {} and Head.objects.get().hidden_choices == []',
      'free = [ids[k] for k in ("shino","room","cloudy-mountains","citrus")]',
      'reorder_choices("free",free,[free[-1],*free[:-1]])',
      'cup, lotus = ids["minimal"], ids["lotus"]',
      'ink,ripple,fan = [ids[k] for k in ("ink-currents","ripple-pools","mountain-fan")]',
      'reorder_choices("premium",[cup,lotus,ink,ripple,fan],[ripple,lotus,ink,cup,fan])',
    );
    await current(call, 'Mixed', reordered);
    await configure(
      project,
      'set_availability(int(ids["room"]),False)',
      'set_availability(int(ids["ripple-pools"]),False)',
    );
    const hidden = {
      ...reordered,
      alternatives: [citrus, lotus, shino, ink, cloud, cup, fan],
      previews: [],
      premium_order: ['lotus', 'ink-currents', 'minimal', 'mountain-fan'],
    };
    await current(call, 'Hidden', hidden);
    await configure(
      project,
      'set_availability(int(ids["ink-currents"]),False)',
      'set_availability(int(ids["mountain-fan"]),False)',
    );
    await current(call, 'Empty', {
      ...hidden,
      alternatives: [citrus, lotus, shino, cup, cloud],
      previews: [],
      premium_order: ['lotus', 'minimal'],
    });
    const { id } = primary;
    const pinned = await call('orderPinned', { id, service: () => readPinnedWheelV2(api, id) });
    const negotiated = await call('vendor-orderPinned', {
      id,
      service: () => readPinnedWheel(api, id),
      unwrap: true,
    });
    assert.deepEqual(publishedWheel(pinned), primary);
    assert.deepEqual(publishedWheel(negotiated), primary);
    await configure(
      project,
      'for key in ["room","ink-currents","ripple-pools","mountain-fan"]: set_availability(int(ids[key]),True)',
    );
    await current(call, 'Restored', reordered);
  } finally {
    await configure(project, 'Head.objects.filter(pk=1).update(picker_order={},hidden_choices=[])');
  }
}
