import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import '@/shared/i18n';
import { DraftContext } from '@/features/tasting/hooks/useDraft';
import { AssignmentDialog } from '@/features/tasting/components/AssignmentDialog';
import Tracking from '@/features/tasting/components/Tracking/Tracking';
import { AromaTree } from '@/shared/models/wheel';
import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

afterEach(cleanup);

const button = (name) => screen.getByRole('button', { name });
const cell = (name) => screen.getByRole('checkbox', { name });
const occupied = (name) => screen.queryByRole('button', { name, description: 'Has picks' });
const remove = (name) => button(`Remove ${name} from all infusions`);

function openEditor(picks) {
  const draft = { id: 'one', revision: 3, current: 17, tracking: false, picks };
  const selected = new AromaTree({
    color: 'white',
    children: Object.keys(picks).map((id) => ({
      id,
      kind: 'leaf',
      en: en.aromas[id],
      ua: ua.aromas[id],
    })),
  }).leaves();
  const edit = vi.fn().mockResolvedValue(true);

  function Fixture() {
    const [active, setActive] = React.useState(false);

    const openDialog = () => setActive(true);

    const closeDialog = () => setActive(false);

    return (
      <>
        <Tracking draft={draft} onAssign={openDialog} />
        {active && <AssignmentDialog draft={draft} selected={selected} onClose={closeDialog} />}
      </>
    );
  }

  render(
    <DraftContext.Provider value={{ draft, edit }}>
      <Fixture />
    </DraftContext.Provider>,
  );
  expect(screen.queryByRole('button', { name: 'Edit infusions' })).toBeNull();
  fireEvent.click(cell('Track infusions'));

  return { draft, edit };
}

test('one staged map spans ranges without navigating the tasting or changing its draft', () => {
  const { draft, edit } = openEditor({ lemon: [], rose: [] });
  fireEvent.click(cell('Lemon 2'));
  fireEvent.click(cell('Rose 1'));
  fireEvent.click(button('16–20'));
  fireEvent.click(cell('Lemon 17'));
  fireEvent.click(button('1–5'));
  expect(button('1–5').getAttribute('aria-pressed')).toBe('true');
  const [head, body] = within(screen.getByRole('table')).getAllByRole('rowgroup');
  expect(within(head).getAllByRole('checkbox')).toHaveLength(5);
  expect(within(body).getAllByRole('checkbox')).toHaveLength(10);
  fireEvent.click(cell('Lemon 3'));
  fireEvent.click(button('16–20'));
  expect(cell('Lemon 17').checked).toBe(true);
  expect(occupied('16–20')).toBeTruthy();
  fireEvent.click(cell('Lemon 17'));
  expect(occupied('16–20')).toBeNull();
  expect(button('Confirm').disabled).toBe(false);
  fireEvent.click(cell('Lemon 20'));
  fireEvent.click(cell('Rose 20'));
  fireEvent.click(button('1–5'));
  expect(cell('Lemon 3').checked).toBe(true);
  expect(occupied('16–20')).toBeTruthy();
  expect(edit).not.toHaveBeenCalled();
  expect(draft.picks).toEqual({ lemon: [], rose: [] });
  fireEvent.click(button('Confirm'));
  expect(edit).toHaveBeenCalledOnce();
  const update = edit.mock.calls[0][0];
  expect(update({ ...draft, intensities: { 0: { lemon: 5 } } }).intensities).toEqual({
    0: { lemon: 5 },
  });
  expect(update(draft)).toEqual({
    ...draft,
    tracking: true,
    current: 17,
    picks: { lemon: [2, 3, 20], rose: [1, 20] },
  });

  for (const stale of [
    { ...draft, id: 'other' },
    { ...draft, revision: 4 },
  ]) {
    expect(update(stale)).toBe(stale);
  }
});

test('column controls follow retained rows and preserve hidden assignments and strengths', () => {
  const { draft, edit } = openEditor({ jasmine: [1, 3], lemon: [], rose: [] });
  const first = cell(/Infusion 1 · 0 of 2 selected · Select all/);
  fireEvent.click(cell('Lemon 1'));
  expect(first.indeterminate).toBe(true);
  fireEvent.click(first);
  expect(first.checked).toBe(true);
  expect(cell('Rose 1').checked).toBe(true);
  fireEvent.click(cell('Rose 1'));
  expect(first.indeterminate).toBe(true);
  fireEvent.click(remove('Rose'));
  expect(first.checked).toBe(true);
  expect(cell(/Infusion 1 · 1 of 1 selected · Clear/)).toBe(first);
  fireEvent.click(first);
  expect(occupied('1–5')).toBeNull();
  expect(button('Confirm').disabled).toBe(true);
  fireEvent.click(button('16–20'));
  fireEvent.click(cell(/Infusion 20 ·/));
  fireEvent.click(button('1–5'));
  expect(button('Confirm').disabled).toBe(false);
  expect(edit).not.toHaveBeenCalled();
  fireEvent.click(button('Confirm'));
  const intensities = { 0: { lemon: 4 }, 1: { jasmine: 3 } };
  expect(edit.mock.calls[0][0]({ ...draft, intensities })).toEqual({
    ...draft,
    tracking: true,
    picks: { jasmine: [1, 3], lemon: [20] },
    intensities,
  });
});

test('re-enabling tracking keeps restored assignments when the final editable row is removed', async () => {
  const { draft, edit } = openEditor({ lemon: [1, 20], rose: [] });
  expect(screen.queryByText('Lemon')).toBeNull();
  expect(occupied('16–20')).toBeNull();
  expect(button('Confirm').disabled).toBe(true);
  fireEvent.click(cell('Rose 2'));
  expect(button('Confirm').disabled).toBe(false);
  fireEvent.click(cell('Rose 2'));
  expect(button('Confirm').disabled).toBe(true);
  expect(
    screen.getByRole('rowheader', { name: 'Rose', description: 'Choose an infusion' }),
  ).toBeTruthy();
  expect(screen.getByRole('status').textContent).toBe('Choose an infusion for each aroma.');
  fireEvent.click(button('16–20'));
  fireEvent.click(cell('Rose 20'));
  fireEvent.click(button('1–5'));
  expect(screen.queryByRole('status')).toBeNull();
  expect(button('Confirm').disabled).toBe(false);
  fireEvent.click(button('16–20'));
  fireEvent.click(cell('Rose 20'));
  expect(button('Confirm').disabled).toBe(true);
  fireEvent.click(remove('Rose'));
  await waitFor(() => expect(document.activeElement).toBe(button('Cancel')));
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.queryByText(/Select an infusion number/)).toBeNull();
  expect(screen.getByText(/Earlier assignments will be kept/)).toBeTruthy();
  fireEvent.click(button('Confirm'));
  expect(edit.mock.calls[0][0](draft)).toEqual({
    ...draft,
    tracking: true,
    picks: { lemon: [1, 20] },
  });
  const rated = { ...draft, intensities: { 0: { rose: 5 }, 1: { lemon: 3 } } };
  expect(edit.mock.calls[0][0](rated).intensities).toEqual({ 1: { lemon: 3 } });
  expect(rated.intensities[0].rose).toBe(5);
});

test('the bin clears the entire aroma across ranges and moves focus to an adjacent row', async () => {
  const { draft, edit } = openEditor({ rose: [], lemon: [], raspberry: [] });
  fireEvent.click(cell('Rose 1'));
  fireEvent.click(cell('Raspberry 3'));
  fireEvent.click(cell('Lemon 2'));
  fireEvent.click(button('16–20'));
  fireEvent.click(cell('Lemon 17'));
  fireEvent.click(remove('Lemon'));
  await waitFor(() => expect(document.activeElement).toBe(remove('Raspberry')));
  expect(occupied('16–20')).toBeNull();
  remove('Rose').focus();
  fireEvent.click(remove('Rose'));
  await waitFor(() => expect(document.activeElement).toBe(remove('Raspberry')));
  fireEvent.click(button('Confirm'));
  expect(edit.mock.calls[0][0](draft).picks).toEqual({ raspberry: [3] });
});

test('cancelling discards both a removal and an assignment on another page', () => {
  const { draft, edit } = openEditor({ lemon: [], rose: [] });
  fireEvent.click(cell('Lemon 2'));
  fireEvent.click(cell('Rose 1'));
  fireEvent.click(button('16–20'));
  fireEvent.click(cell('Lemon 17'));
  fireEvent.click(button('1–5'));
  fireEvent.click(remove('Lemon'));
  fireEvent.click(button('16–20'));
  fireEvent.click(cell('Rose 20'));
  fireEvent.click(button('Cancel'));
  expect(edit).not.toHaveBeenCalled();
  expect(draft.picks).toEqual({ lemon: [], rose: [] });
});
