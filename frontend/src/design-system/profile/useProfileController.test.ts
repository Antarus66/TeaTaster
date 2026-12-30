import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import type { ProfileEvent, ProfileRoute, Selection, View } from '@/shared/types/profile';

import { useProfileController } from '@/design-system/profile/useProfileController';
import { profileFixtures as fixtures } from '@stories/profile/profileFixtures';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function open(route: ProfileRoute, data = fixtures.sparse, current = 3) {
  const source = { identity: 'tea', data, current };
  const initialProps = { ...route, ...source };
  const hook = renderHook(useProfileController, { initialProps });
  const send = (event: ProfileEvent) => act(() => hook.result.current.dispatch(event));

  return {
    ...hook,
    send,
    update: (props: Partial<typeof source>, permissions = route) =>
      hook.rerender({ ...permissions, ...source, ...props }),
    state: () => hook.result.current.state,
    view: (view: View) => send({ type: 'view', view }),
    select: (selection: Selection) => send({ type: 'select', selection }),
  };
}

const group = (number: number): Selection => ({ kind: 'group', number });
const all = { kind: 'all' } as const;
const lemon = { kind: 'aroma', id: '0' } as const;

it('opens on the current group, traces by ID and retains inspection when labels change', () => {
  const onCurrent = vi.fn();
  const { state, view, select, send, update, result } = open(
    { mode: 'live', onCurrent, pending: false },
    fixtures.rated,
    1,
  );
  expect(state()).toMatchObject({ view: 'wheel', names: true, infusions: true });
  expect(state().selection).toEqual(group(1));
  view('profile');
  expect(state()).toMatchObject({ selection: all, names: true, infusions: true });
  send({ type: 'names' });
  send({ type: 'infusions' });
  select(lemon);
  expect(state().selection).toEqual(lemon);
  expect(result.current.data.groups.filter((g) => g.picks.includes(lemon.id))).toHaveLength(2);
  send({ type: 'panel', panel: 'infusions' });
  view('tower');
  expect(state()).toMatchObject({ names: true, infusions: true });
  send({ type: 'names' });
  update({ data: { ...fixtures.rated, groups: fixtures.rated.groups.map((g) => ({ ...g })) } });
  expect(state()).toMatchObject({
    panel: 'infusions',
    selection: lemon,
    names: false,
    infusions: true,
  });
  select(lemon);
  expect(state().selection).toEqual(all);
  const cell = { kind: 'cell', id: '0' } as const;
  select({ ...cell, number: 1 });
  select({ ...cell, number: 2 });
  expect(state().selection).toEqual({ ...cell, number: 2 });
  select({ ...cell, number: 2 });
  expect(state().selection).toEqual(all);
  view('wheel');
  expect(state().selection).toEqual(group(1));
  view('profile');
  expect(state()).toMatchObject({
    names: true,
    infusions: false,
    panel: 'infusions',
    selection: all,
  });
  expect(onCurrent).not.toHaveBeenCalled();
});

it('retains the mesh setting across tabs and resets it for a different tasting', () => {
  const { view, send, state, update } = open({ mode: 'review', onFilter: vi.fn() });
  view('tower');
  expect(state().mesh).toBe(false);
  send({ type: 'mesh' });
  view('wheel');
  view('profile');
  view('tower');
  expect(state()).toMatchObject({ mesh: true, infusions: true, names: true });
  update({ identity: 'another tasting' });
  view('tower');
  expect(state().mesh).toBe(false);
});

it('applies only the last changed manual number on return to an eligible live draft', () => {
  const onCurrent = vi.fn();
  const { view, select, state, update } = open({ mode: 'live', onCurrent, pending: false });
  view('tower');
  select(group(1));
  select(group(1));
  expect(state().selection).toEqual(all);
  select(group(20));
  select(all);
  expect(onCurrent).not.toHaveBeenCalled();
  view('wheel');
  view('wheel');
  expect(onCurrent).toHaveBeenCalledExactlyOnceWith(20);
  update({ current: 20 });
  view('tower');
  expect(state().selection).toEqual(all);
  select(group(3));
  update({ current: 20 }, { mode: 'live', pending: true, onCurrent });
  view('wheel');
  expect(onCurrent).toHaveBeenCalledTimes(1);
});

it('returns a selected group or All to the review filter only', () => {
  const onFilter = vi.fn();
  const before = structuredClone(fixtures.sparse.groups);
  const { view, select, update } = open({ mode: 'review', onFilter });
  view('profile');
  view('wheel');
  expect(onFilter).not.toHaveBeenCalled();
  view('profile');
  select(group(20));
  view('tower');
  view('wheel');
  expect(onFilter).toHaveBeenCalledExactlyOnceWith(20);
  update({ current: 20 });
  view('tower');
  view('wheel');
  expect(onFilter).toHaveBeenCalledTimes(1);
  view('profile');
  select(all);
  view('wheel');
  expect(onFilter).toHaveBeenLastCalledWith(undefined);
  expect(fixtures.sparse.groups).toEqual(before);
});

it('retains the inspected occurrence’s number on the read-only wheel', () => {
  const onFilter = vi.fn();
  const { view, select } = open({ mode: 'review', onFilter }, fixtures.rated, 1);
  view('profile');
  select({ kind: 'cell', id: '0', number: 2 });
  view('wheel');
  expect(onFilter).toHaveBeenCalledExactlyOnceWith(2);
});

it('keeps manual selections across projections without scheduling any advancement', () => {
  vi.useFakeTimers();
  const onCurrent = vi.fn();
  const { view, state, select } = open(
    { mode: 'live', pending: false, onCurrent },
    fixtures.rated,
    7,
  );
  view('tower');
  // The current draft can be empty, even when earlier groups have observations.
  expect(state().selection).toEqual(all);

  for (const choice of [group(1), all, lemon]) {
    select(choice);

    for (const projection of ['profile', 'tower'] as const) {
      view(projection);
      expect(vi.getTimerCount()).toBe(0);
      act(() => vi.advanceTimersByTime(7000));
      expect(state().selection).toEqual(choice);
    }
  }

  expect(onCurrent).not.toHaveBeenCalled();
  view('wheel');
  expect(onCurrent).toHaveBeenCalledExactlyOnceWith(1);
});

it('never changes the live draft when returning from a cell or aroma trace', () => {
  const onCurrent = vi.fn();
  const { view, select } = open({ mode: 'live', pending: false, onCurrent }, fixtures.rated, 1);
  view('profile');
  select({ kind: 'cell', id: '0', number: 2 });
  view('wheel');
  view('tower');
  select(lemon);
  view('wheel');
  expect(onCurrent).not.toHaveBeenCalled();
});

it('resets inspection when a review is replaced, unavailable or revoked', () => {
  const onFilter = vi.fn();
  const { view, state, send, select, update } = open({
    mode: 'review',
    onFilter,
  });
  view('tower');
  send({ type: 'names' });
  select(group(20));
  update({ identity: 'replacement' });
  expect(state()).toMatchObject({
    view: 'wheel',
    names: true,
    selection: group(3),
  });
  view('tower');
  select(group(1));
  update({ identity: 'replacement', data: fixtures.unavailable });
  expect(state()).toMatchObject({ view: 'wheel', selection: group(3) });
  expect(onFilter).not.toHaveBeenCalled();
});

it.each([fixtures.empty, fixtures.session])(
  'ignores manual numbers for empty or untracked data',
  (data) => {
    const onCurrent = vi.fn();
    const { view, state, select } = open({ mode: 'live', pending: false, onCurrent }, data, 0);
    view('profile');
    select(group(1));
    expect(state().selection).toEqual(all);
    view('wheel');
    expect(onCurrent).not.toHaveBeenCalled();
  },
);

it('reveals an asynchronous failure without applying a manual change to the draft', () => {
  const onCurrent = vi.fn();
  const { view, select, state, result } = open({ mode: 'live', onCurrent, pending: false });
  const recover = result.current.requestFullWheel;
  view('tower');
  select(group(20));
  act(recover);
  expect(state()).toMatchObject({ view: 'wheel', selection: group(3) });
  expect(onCurrent).not.toHaveBeenCalled();
});

it('drops a removed occurrence without losing a valid trace on a refreshed draft', () => {
  const { view, select, update, state } = open(
    { mode: 'live', onCurrent: vi.fn(), pending: false },
    fixtures.rated,
    1,
  );
  view('profile');
  select({ kind: 'cell', id: '0', number: 1 });
  const changed = {
    ...fixtures.rated,
    groups: [{ number: 1, picks: ['1'], fields: [] }, fixtures.rated.groups[1]],
  };
  update({ data: changed });
  expect(state().selection).toEqual(all);
  select(lemon);
  update({ data: fixtures.rated });
  expect(state().selection).toEqual(lemon);
  update({ data: fixtures.empty });
  expect(state().selection).toEqual(all);
});

it('forgets manual numbers when tracking changes in another window', () => {
  const onCurrent = vi.fn();
  const { view, select, update, state } = open({
    mode: 'live',
    pending: false,
    onCurrent,
  });
  view('tower');
  select(group(20));
  update({ data: fixtures.session });
  expect(state().selection).toEqual(all);
  update({ data: fixtures.sparse });
  view('wheel');
  expect(onCurrent).not.toHaveBeenCalled();
});

it('always shows profile names and remembers independent 3D choices', () => {
  const { state, view, send } = open({ mode: 'review', onFilter: vi.fn() });
  view('tower');
  expect(state()).toMatchObject({ names: true, infusions: true, selection: all });
  send({ type: 'names' });
  send({ type: 'infusions' });
  view('profile');
  send({ type: 'names' });
  expect(state()).toMatchObject({ names: true, infusions: true });
  view('tower');
  expect(state()).toMatchObject({ names: false, infusions: false });
});
