import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { ProfileEvent, ProfileRoute, Selection, View } from '../models/profile/contracts';
import { useProfileController } from '../models/profile/interaction';
import { profileFixtures as fixtures } from '../stories/profileFixtures';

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
const tick = (ms = 1750) => act(() => vi.advanceTimersByTime(ms));

it('opens on the current group, traces by ID and retains inspection when labels change', () => {
  const onCurrent = vi.fn();
  const { state, view, select, send, update, result } = open(
    { mode: 'live', onCurrent, pending: false },
    fixtures.rated,
    1,
  );
  expect(state()).toMatchObject({ view: 'wheel', names: true, infusions: true });
  view('profile');
  expect(state().selection).toEqual(group(1));
  select(lemon);
  expect(state().selection).toEqual(lemon);
  expect(result.current.data.groups.filter((g) => g.picks.includes(lemon.id))).toHaveLength(2);
  send({ type: 'panel', panel: 'infusions' });
  view('tower');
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
  expect(state()).toMatchObject({ names: false, panel: 'infusions', selection: group(1) });
  expect(onCurrent).not.toHaveBeenCalled();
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
  expect(state().selection).toEqual(group(20));
  select(group(3));
  update({ current: 20 }, { mode: 'live', pending: true, onCurrent });
  view('wheel');
  expect(onCurrent).toHaveBeenCalledTimes(1);
});

it('returns a selected group or All to the review filter only', () => {
  const onFilter = vi.fn();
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
  view('profile');
  select(all);
  view('wheel');
  expect(onFilter).toHaveBeenLastCalledWith(undefined);
});

it('retains the inspected occurrence’s number on the read-only wheel', () => {
  const onFilter = vi.fn();
  const { view, select } = open({ mode: 'review', onFilter }, fixtures.rated, 1);
  view('profile');
  select({ kind: 'cell', id: '0', number: 2 });
  view('wheel');
  expect(onFilter).toHaveBeenCalledExactlyOnceWith(2);
});

it('plays only recorded groups every 1.75 seconds, then returns to All without editing', () => {
  vi.useFakeTimers();
  const onCurrent = vi.fn();
  const { view, state, select, send } = open(
    { mode: 'live', pending: false, onCurrent },
    fixtures.sparse,
    7,
  );
  view('tower');
  expect(state().selection).toEqual(group(7));
  select(lemon);
  send({ type: 'play' });
  expect(state()).toMatchObject({ playing: true, selection: group(1) });
  tick(1749);
  view('profile');
  expect(state().selection).toEqual(group(1));
  tick(1);
  expect(state().selection).toEqual(group(3));
  tick();
  expect(state().selection).toEqual(group(20));
  tick();
  expect(state()).toMatchObject({ playing: false, selection: all });
  send({ type: 'play' });
  view('wheel');
  expect(state()).toMatchObject({ playing: false, selection: group(7) });
  expect(onCurrent).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('pauses in place and stops for manual inspection, retaining the explicit editing choice', () => {
  vi.useFakeTimers();
  const onCurrent = vi.fn();
  const { view, state, select, send } = open({ mode: 'live', pending: false, onCurrent });
  view('tower');
  select(group(20));
  send({ type: 'play' });
  tick();
  send({ type: 'pause' });
  tick(7000);
  expect(state()).toMatchObject({ playing: false, selection: group(3) });
  send({ type: 'play' });
  select(lemon);
  tick();
  expect(state()).toMatchObject({ playing: false, selection: lemon });
  send({ type: 'play' });
  view('wheel');
  expect(onCurrent).toHaveBeenCalledExactlyOnceWith(20);
  expect(vi.getTimerCount()).toBe(0);
});

it('resets the view and cancels playback when replaced, unavailable or revoked', () => {
  vi.useFakeTimers();
  const { view, state, send, update, unmount } = open({ mode: 'review', onFilter: vi.fn() });
  view('tower');
  send({ type: 'names' });
  send({ type: 'play' });
  update({ identity: 'replacement' });
  expect(state()).toMatchObject({ view: 'wheel', playing: false, names: true });
  expect(vi.getTimerCount()).toBe(0);
  view('tower');
  send({ type: 'play' });
  update({ identity: 'replacement', data: fixtures.unavailable });
  expect(state()).toMatchObject({ view: 'wheel', playing: false });
  expect(vi.getTimerCount()).toBe(0);
  update({ data: fixtures.spring });
  view('tower');
  send({ type: 'play' });
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it.each([fixtures.empty, fixtures.session])(
  'prevents sequence playback with no numbers',
  (data) => {
    const onCurrent = vi.fn();
    const { view, state, select, send } = open(
      { mode: 'live', pending: false, onCurrent },
      data,
      0,
    );
    view('profile');
    select(group(1));
    send({ type: 'play' });
    expect(state()).toMatchObject({ playing: false, selection: all });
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

it('forgets manual numbers and stops playback when tracking changes in another window', () => {
  vi.useFakeTimers();
  const onCurrent = vi.fn();
  const { view, select, send, update, state } = open({
    mode: 'live',
    pending: false,
    onCurrent,
  });
  view('tower');
  select(group(20));
  send({ type: 'play' });
  update({ data: fixtures.session });
  expect(state()).toMatchObject({ playing: false, selection: all });
  expect(vi.getTimerCount()).toBe(0);
  update({ data: fixtures.sparse });
  view('wheel');
  expect(onCurrent).not.toHaveBeenCalled();
});
