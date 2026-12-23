import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '../i18n/i18n';
import { DraftContext } from '../components/Drafts';
import Tracking from '../components/Tracking';
import { AromaTree } from '../models/aroma/AromaTree';
import en from '../i18n/locales/en.json';
import ua from '../i18n/locales/ua.json';

afterEach(cleanup);

const button = (name) => screen.getByRole('button', { name });
const cell = (name) => screen.getByRole('checkbox', { name });
const occupied = (name) => screen.queryByRole('button', { name, description: 'Has picks' });
const remove = (name) => button(`Remove ${name} from all infusions`);

function openEditor(picks, tracking = true) {
  const draft = { id: 'one', revision: 3, current: 17, tracking, picks };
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
  render(
    <DraftContext.Provider value={{ draft, edit }}>
      <Tracking draft={draft} selected={selected} />
    </DraftContext.Provider>,
  );
  fireEvent.click(tracking ? button('Edit infusions') : cell('Track infusions'));
  return { draft, edit };
}

test('one staged map spans ranges without navigating the tasting or changing its draft', () => {
  const { draft, edit } = openEditor({ lemon: [2, 17], rose: [1] });
  expect(button('1–5').getAttribute('aria-pressed')).toBe('true');
  expect(within(screen.getByRole('dialog')).getAllByRole('checkbox')).toHaveLength(10);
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
  expect(draft.picks).toEqual({ lemon: [2, 17], rose: [1] });
  fireEvent.click(button('Confirm'));
  expect(edit).toHaveBeenCalledOnce();
  const update = edit.mock.calls[0][0];
  expect(update(draft)).toEqual({
    ...draft,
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

test('re-enabling tracking keeps restored assignments when the final editable row is removed', async () => {
  const { draft, edit } = openEditor({ lemon: [1, 20], rose: [] }, false);
  expect(screen.queryByText('Lemon')).toBeNull();
  expect(occupied('16–20')).toBeNull();
  expect(button('Confirm').disabled).toBe(true);
  fireEvent.click(cell('Rose 2'));
  expect(button('Confirm').disabled).toBe(false);
  fireEvent.click(cell('Rose 2'));
  expect(button('Confirm').disabled).toBe(true);
  expect(screen.getByText('Choose an infusion')).toBeTruthy();
  fireEvent.click(remove('Rose'));
  await waitFor(() => expect(document.activeElement).toBe(button('Cancel')));
  expect(screen.getByText(/Earlier assignments will be kept/)).toBeTruthy();
  fireEvent.click(button('Confirm'));
  expect(edit.mock.calls[0][0](draft)).toEqual({
    ...draft,
    tracking: true,
    picks: { lemon: [1, 20] },
  });
});

test('the bin clears the entire aroma across ranges and moves focus to an adjacent row', async () => {
  const { draft, edit } = openEditor({ rose: [1], lemon: [2, 17], raspberry: [3] });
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
  const { draft, edit } = openEditor({ lemon: [2, 17], rose: [1] });
  fireEvent.click(remove('Lemon'));
  fireEvent.click(button('16–20'));
  fireEvent.click(cell('Rose 20'));
  fireEvent.click(button('Cancel'));
  expect(edit).not.toHaveBeenCalled();
  expect(draft.picks).toEqual({ lemon: [2, 17], rose: [1] });
});
