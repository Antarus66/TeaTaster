import React, { useState } from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { WheelAccessScope } from '@/features/tasting/components/WheelAccessScope';
import { LiveWorkspace } from '@/features/tasting/components/LiveWorkspace/LiveWorkspace';
import { DraftContext } from '@/features/tasting/hooks/useDraft';
import { fresh } from '@/features/tasting/services/drafts';

// Inspect the data exchanged with the gallery and render the actual live form.
// The browser journey drives the graphic picker and the three projections.
const workspace = vi.hoisted(() => vi.fn());
vi.mock('@/design-system/organisms/ProfileWorkspace/ProfileWorkspace', () => ({
  default: (props) => {
    workspace(props);
    return props.children(false);
  },
  useRequestFullWheel: () => vi.fn(),
}));

const tea = { id: 1, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
const minimal = { key: 'minimal', name: 'Minimalist', style: 'minimalist', artwork_version: 1 };
const room = { key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 };
const alternatives = [
  { id: 1, ...room },
  { id: 2, ...minimal },
];
const leaf = { id: 'one', color: '', kind: 'leaf', en: 'Honey', ua: 'Мед', cs: 'Med' };
const rose = { ...leaf, id: 'two', en: 'Rose', ua: 'Троянда', cs: 'Růže' };
const wheel = {
  id: 1,
  edition: room,
  published: '2026-03-01T10:00:00Z',
  revision: 2,
  root: { color: 'white', children: [leaf, rose] },
  alternatives,
};
const initial = {
  ...fresh('owner', wheel, wheel.published),
  tracking: true,
  tea: 1,
  notes: 'First note',
  brewing: { 1: { seconds: '36' } },
  picks: { one: [1], two: [1, 2] },
  intensities: { 1: { one: 3, two: 2 }, 2: { two: 4 } },
};

function Editor({ request }) {
  const [draft, setDraft] = useState(initial);

  async function edit(change) {
    setDraft((current) => ({ ...change(current), revision: current.revision + 1 }));
    return true;
  }

  const refresh = vi.fn();
  return (
    <WheelAccessScope access={{ granted: true, generation: 1 }}>
      <DraftContext.Provider value={{ draft, ready: true, edit }}>
        <LiveWorkspace owner="owner" refresh={refresh} request={request} />
      </DraftContext.Provider>
    </WheelAccessScope>
  );
}

afterEach(() => {
  cleanup();
  workspace.mockClear();
  vi.unstubAllGlobals();
});

async function openWorkspace(failed = false) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  const request = vi.fn(async (path) => {
    if (path === 'tea-types/') return [{ id: 2, name: 'Green' }];

    if (path === 'teas/') return { next: null, results: [tea] };

    if (!failed && path === 'wheels/2/') {
      return {
        ...wheel,
        id: 2,
        edition: minimal,
        alternatives: undefined,
        root: { color: 'white', children: [leaf] },
      };
    }

    throw Error('Offline');
  });
  render(<Editor request={request} />);
  await screen.findByRole('option', { name: /Spring/ });
  return request;
}

function props() {
  return workspace.mock.lastCall[0];
}

test('switches the live edition without remounting form fields and announces only missing picks', async () => {
  const request = await openWorkspace();
  const notes = screen.getByDisplayValue('First note');
  const seconds = screen.getByDisplayValue('36');
  fireEvent.change(notes, { target: { value: 'Fresh notes' } });
  const { identity, picker } = props();
  expect(props().edition).toEqual(room);
  expect(picker.options).toEqual(alternatives);
  await act(() => picker.choose(picker.options[1]));
  expect(request).toHaveBeenLastCalledWith('wheels/2/', undefined, 'GET', { version: 'v2' });
  expect(props()).toMatchObject({
    identity,
    title: tea.name,
    edition: minimal,
    current: 1,
    data: { groups: [{ picks: ['one'], intensities: { one: 3 } }] },
  });
  expect(screen.getByDisplayValue('Fresh notes')).toBe(notes);
  expect(screen.getByDisplayValue('36')).toBe(seconds);
  expect(screen.queryByRole('dialog')).toBeNull();
  const summary = within(screen.getByRole('status'));
  expect(summary.getAllByRole('listitem')).toHaveLength(1);
  expect(summary.getByText('Rose')).toBeTruthy();
  expect(summary.getByText('Infusion 1 · Infusion 2')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Undo switch' }));
  expect(screen.queryByRole('status')).toBeNull();
  expect(props().edition).toEqual(room);
  expect(props().data.groups).toMatchObject([
    { picks: ['one', 'two'], intensities: { one: 3, two: 2 } },
    { picks: ['two'], intensities: { two: 4 } },
  ]);
  expect(screen.getByDisplayValue('Fresh notes')).toBe(notes);
  expect(screen.getByDisplayValue('36')).toBe(seconds);
});

test('failed pinned reads show a dismissible error without changing the editable workspace', async () => {
  await openWorkspace(true);
  const { picker, data } = props();
  await act(() => picker.choose(picker.options[1]));
  expect(screen.getByRole('alert').textContent).toContain('unchanged');
  expect(props().edition).toEqual(room);
  expect(props().data).toEqual(data);
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('alert')).toBeNull();
});
