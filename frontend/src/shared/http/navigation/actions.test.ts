import { expect, test } from 'vitest';

import { actionInput } from '@/shared/http/navigation/actions';

const href = '/api/v2/fixture/';
const tag = '"observed"';
const target = '"other,resource"';
const draft = '32878d77-f0ab-4761-a107-7358a202ee44';
const leaf = '8e8b0af1-9250-4393-a950-cf9337e16395';
const tea = { type: 1, name: 'Spring Mist', producer: 'Farm', year: null };
const group = { number: 2, seconds: 1.5, picks: [leaf], intensities: { [leaf]: 3 } };
const submission = {
  draft_id: draft,
  started_at: '2026-03-01T10:00:00Z',
  wheel: 1,
  tracking: true,
  groups: [group],
  tea: 2,
  rating: null,
  notes: 'Private',
};

function post(input: string) {
  return { href, input, method: 'POST', type: 'application/json', values: {}, requires: ['csrf'] };
}

function patch(input: string, values: unknown = {}, validator = 'self') {
  return { ...post(input), method: 'PATCH', values, requires: ['csrf', 'if-match'], validator };
}

function edit(body: unknown) {
  return actionInput(
    'v2_correct_tasting',
    'edit-metadata',
    patch('edit-metadata'),
    body,
    tag,
    false,
  );
}

function save(body: unknown) {
  return actionInput('v2_save_tasting', 'save-tasting', post('save-tasting'), body, null, false);
}

test('fixed PATCH transitions bind exactly one operation and keep clients from overriding the value', () => {
  const transitions: [string, string, string, Record<string, boolean | string>][] = [
    ['v2_update_tea', 'archive', 'archive', { archive: true }],
    ['v2_update_tea', 'reactivate', 'reactivate', { archive: false }],
    ['v2_set_state', 'move-to-trash', 'move-to-trash', { state: 'trashed' }],
    ['v2_set_state', 'restore', 'restore', { state: 'active' }],
    ['v2_update_sharing', 'enable-sharing', 'sharing-enabled', { enabled: true }],
    ['v2_update_sharing', 'disable-sharing', 'sharing-enabled', { enabled: false }],
  ];

  for (const [operation, relation, input, values] of transitions) {
    const control = patch(input, values);
    const apply = (action: unknown, body?: unknown) =>
      actionInput(operation, relation, action, body, tag, false);
    expect(apply(control)).toStrictEqual({ href, method: 'PATCH', body: values, ifMatch: tag });
    expect(() => apply(control, values)).toThrow();
    expect(() => apply({ ...control, values: {} })).toThrow();
    expect(() => apply({ ...control, values: { ...values, notes: 'private' } })).toThrow();
    expect(() => actionInput('v2_create_tea', relation, control, undefined, tag, false)).toThrow();
  }
});

test('targeted moves use the selected resource proof and reject every substitute', () => {
  const values = { state: 'active' };
  const restore = (validator: string, targeted: boolean, observed: string | null) =>
    actionInput(
      'v2_set_state',
      'restore',
      patch('restore', values, validator),
      undefined,
      observed,
      targeted,
    );
  expect(restore(target, true, tag).ifMatch).toBe(target);
  expect(restore(target, true, null).ifMatch).toBe(target);
  expect(() => restore('self', true, tag)).toThrow();
  expect(() => restore(target, false, tag)).toThrow();
  expect(() => restore('self', false, null)).toThrow();

  for (const proof of ['*', 'W/"weak"', '"one","two"', '"bad\nvalue"', '', '""']) {
    expect(() => restore(proof, true, tag)).toThrow();
    expect(() => restore('self', false, proof)).toThrow();
  }
});

test('closed control, input and proof vocabularies apply before interpreting any values', () => {
  const valid = patch('archive', { archive: true });
  const apply = (control: unknown) =>
    actionInput('v2_update_tea', 'archive', control, undefined, tag, false);

  for (const control of [
    null,
    [],
    {},
    false,
    { ...valid, href: 3 },
    { ...valid, method: 'POST' },
    { ...valid, type: 'text/plain' },
    { ...valid, input: 'reactivate' },
    { ...valid, values: { archive: false } },
    { ...valid, values: { archive: 1 } },
    { ...valid, requires: ['csrf'] },
    { ...valid, requires: ['if-match', 'csrf'] },
    { ...valid, requires: ['csrf', 'if-match', 'csrf'] },
    { ...valid, validator: undefined },
    { ...valid, extra: undefined },
    { ...valid, values: [] },
    Object.create(valid),
  ]) {
    expect(() => apply(control)).toThrow();
  }

  expect(() =>
    actionInput('v2_delete_session', 'sign-in-google', post('sign-in'), undefined, null, false),
  ).toThrow();
  expect(() => actionInput('v2_update_tea', 'toString', valid, undefined, tag, false)).toThrow();
});

test('sign-out uses no body and accepts only CSRF proof', () => {
  const control = { ...post('sign-out'), method: 'DELETE', type: 'none' };
  const remove = (action: unknown, body?: unknown) =>
    actionInput('v2_delete_session', 'sign-out', action, body, null, false);
  expect(remove(control)).toStrictEqual({ href, method: 'DELETE' });
  expect(() => remove(control, {})).toThrow();
  expect(() => remove({ ...control, requires: [] })).toThrow();
  expect(() => remove({ ...control, validator: 'self' })).toThrow();
  expect(() => remove({ ...control, type: 'application/json' })).toThrow();
});

test('tea creation and edits reject extra commands, unsafe IDs and invalid years', () => {
  const create = (body: unknown) =>
    actionInput('v2_create_tea', 'create-tea', post('create-tea'), body, null, false);
  const update = (body: unknown) =>
    actionInput('v2_update_tea', 'edit-tea', patch('edit-tea', {}, target), body, tag, true);
  expect(create(tea).body).toBe(tea);
  const body = { producer: '', year: undefined };
  expect(update(body)).toEqual({ href, method: 'PATCH', ifMatch: target, body });

  for (const invalid of [
    { name: '' },
    { type: 0 },
    { type: '1' },
    { year: 0 },
    { year: 10000 },
    { year: Infinity },
    { name: '  ' },
    { producer: null },
    { archive: true },
    { notes: undefined },
  ]) {
    expect(() => create({ ...tea, ...invalid })).toThrow();
    expect(() => update(invalid)).toThrow();
  }

  expect(() => create({ name: 'Tea' })).toThrow();
  expect(() => update({ name: undefined })).toThrow();
  expect(() => update({ name: 'Tea', toJSON: () => ({ archive: true }) })).toThrow();
});

test('consent requires one literal boolean and never changes grant enablement', () => {
  const action = patch('change-note-consent');
  const apply = (body: unknown) =>
    actionInput('v2_update_sharing', 'change-note-consent', action, body, tag, false);
  expect(apply({ include_notes: false }).body).toEqual({ include_notes: false });

  for (const body of [
    undefined,
    {},
    { include_notes: 'false' },
    { include_notes: true, enabled: true },
  ]) {
    expect(() => apply(body)).toThrow();
  }
});

test('corrections accept partial measurements and reject immutable observations', () => {
  const changes = {
    notes: '',
    rating: null,
    groups: [{ number: 2, weight: null, seconds: 0.1, volume: undefined }],
  };
  expect(edit(changes).body).toBe(changes);
  expect(edit({ groups: [{ seconds: 5 }] }).ifMatch).toBe(tag);

  for (const invalid of [
    {},
    { notes: undefined },
    { rating: 6 },
    { notes: null },
    { groups: [] },
    { groups: [group] },
    { tea: 1 },
    { groups: [{ number: 1 }] },
    { groups: [{ seconds: NaN }] },
    { groups: [{ volume: 0 }] },
    { groups: [{ seconds: 5 }, { seconds: 7 }] },
  ]) {
    expect(() => edit(invalid)).toThrow();
  }
});

test('submission keeps pending bytes and checks the full selected or inline tea draft', () => {
  const bytes = JSON.stringify(submission);
  expect(save(submission).body).toBe(submission);
  expect(JSON.stringify(submission)).toBe(bytes);
  const inline = {
    ...submission,
    tea: undefined,
    inline: tea,
    tracking: false,
    groups: [{ picks: [leaf] }],
  };
  expect(save(inline).body).toBe(inline);

  for (const patch of [
    { inline: tea },
    { tea: undefined },
    { tea: 0 },
    { tea: undefined, inline: { ...tea, archive: true } },
    { wheel: Number.MAX_SAFE_INTEGER + 1 },
    { draft_id: 'lost' },
    { started_at: 'today' },
    { tracking: 1 },
    { tracking: false },
    { groups: [] },
    { groups: [group, group] },
    { groups: [{ ...group, picks: [] }] },
    { groups: [{ ...group, seconds: Infinity }] },
    { groups: [{ ...group, picks: [leaf, leaf] }] },
    { groups: [{ ...group, intensities: { [draft]: 1 } }] },
    { groups: [{ ...group, intensities: { [leaf]: 1.5 } }] },
    { groups: [{ ...group, number: 21 }] },
    { groups: [{ ...group, owner: 3 }] },
    { rating: NaN },
    { etag: tag },
  ]) {
    expect(() => save({ ...submission, ...patch })).toThrow();
  }
});

test('purge must pair every unique confirmed ID with its frozen occurrence', () => {
  const purge = (body: unknown) =>
    actionInput('v2_purge', 'purge', post('purge'), body, null, false);
  const body = { ids: [1], entry_versions: { 1: draft } };
  expect(purge(body)).toStrictEqual({ href, method: 'POST', body });

  for (const invalid of [
    {},
    { ...body, ids: [] },
    { ...body, ids: Object.defineProperty([1], '0', { get: () => 1 }) },
    { ...body, ids: new Array(1) },
    { ...body, ids: [1, 1] },
    { ...body, entry_versions: { 1: leaf, 2: draft } },
    { ...body, entry_versions: { 1: 'bad' } },
    { ...body, ids: [2] },
    { ...body, ids: ['1'] },
    { ...body, all: true },
  ]) {
    expect(() => purge(invalid)).toThrow();
  }
});
