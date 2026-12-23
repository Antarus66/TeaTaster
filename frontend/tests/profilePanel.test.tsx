import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import en from '../i18n/locales/en.json';
import ua from '../i18n/locales/ua.json';
import { AromaTree } from '../models/aroma/AromaTree';
import type { ProfileData, ProfileState } from '../models/profile/contracts';
import ProfilePanel from '../components/profile/panel';
import { profileFixtures, profileState } from '../stories/profileFixtures';

afterEach(cleanup);

function inspect(data: ProfileData, initial: Partial<ProfileState> = {}, lng = 'en') {
  const dispatch = vi.fn();
  const i18n = createInstance();
  void i18n.init({ lng, resources: { en: { translation: en }, ua: { translation: ua } } });
  const panel = (state: Partial<ProfileState>) => (
    <I18nextProvider i18n={i18n}>
      <ProfilePanel
        mode="live"
        title="Spring Mist"
        data={data}
        dispatch={dispatch}
        state={{ ...profileState, ...state }}
      />
    </I18nextProvider>
  );
  const { rerender, container } = render(panel(initial));
  return { dispatch, container, update: (state: Partial<ProfileState>) => rerender(panel(state)) };
}

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const status = () => screen.getByRole('status').textContent;
const headers = () => screen.getAllByRole('columnheader').map((el) => el.textContent);

test('column, aroma, trace and cell emit distinct intents without editing the data', () => {
  const data = profileFixtures.rated;
  const before = JSON.stringify(data.groups);
  const { dispatch, update, container } = inspect(data);
  const lemon4 = button('Lemon · Infusion 1 · Intensity 4 of 5 · Leading note');
  const lemon2 = button('Lemon · Infusion 2 · Intensity 2 of 5 · Subtle hint');
  const honey = button('Light honey · Infusion 2 · Intensity unset, shown at 4 of 5');
  fireEvent.click(button('Infusion 2'));
  fireEvent.click(button('Lemon'));
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '4' } });
  fireEvent.click(lemon4);
  fireEvent.click(lemon2);
  fireEvent.click(honey);
  expect(dispatch.mock.calls.map(([event]) => event)).toEqual([
    { type: 'select', selection: { kind: 'group', number: 2 } },
    { type: 'select', selection: { kind: 'aroma', id: '0' } },
    { type: 'select', selection: { kind: 'aroma', id: '4' } },
    { type: 'select', selection: { kind: 'cell', id: '0', number: 1 } },
    { type: 'select', selection: { kind: 'cell', id: '0', number: 2 } },
    { type: 'select', selection: { kind: 'cell', id: '9', number: 2 } },
  ]);
  expect(lemon4.getAttribute('aria-pressed')).toBe('false');
  update({ selection: { kind: 'cell', id: '9', number: 2 } });
  expect(honey.getAttribute('aria-pressed')).toBe('true');
  expect(status()).toContain('Intensity unset, shown at 4 of 5');
  update({ selection: { kind: 'cell', id: '0', number: 1 } });
  expect(status()).toContain('Intensity 4 of 5 · Leading note');
  expect(container.querySelector('input, textarea, [role=slider], button[type=submit]')).toBeNull();
  expect(screen.queryByRole('button', { name: /Remove|Assign|Save/ })).toBeNull();
  expect(container.querySelectorAll('tbody td:empty')).toHaveLength(3);
  expect(JSON.stringify(data.groups)).toBe(before);
});

test('both tabs reflect the traced aroma and exact infusion while playback remains controlled', () => {
  const { dispatch, update } = inspect(profileFixtures.sparse, {
    selection: { kind: 'aroma', id: '4' },
  });
  expect(status()).toContain('Infusions 1, 3');
  expect(headers()).toEqual(['Aroma', '1', '3', '20']);
  expect(screen.getByRole('combobox').getAttribute('title')).toBe('Jasmine');
  fireEvent.click(screen.getByRole('tab', { name: 'Infusions' }));
  update({ panel: 'infusions', selection: { kind: 'group', number: 3 }, playing: true });
  const row = screen.getByRole('button', {
    name: /^Infusion 3.*Temperature.*89 °C.*150 ml.*4 g.*25 s.*Jasmine.*Bright/,
  });
  expect(row.getAttribute('aria-pressed')).toBe('true');
  expect(status()).toContain('Infusion 3 · 89 °C · 150 ml · 4 g · 25 s');
  fireEvent.click(button('Pause'));
  update({ panel: 'infusions', selection: { kind: 'group', number: 3 } });
  fireEvent.click(button('All'));
  fireEvent.click(button('Play'));
  fireEvent.click(button(/^Infusion 20/));
  expect(dispatch.mock.calls.map(([event]) => event)).toEqual([
    { type: 'panel', panel: 'infusions' },
    { type: 'pause' },
    { type: 'select', selection: { kind: 'all' } },
    { type: 'play' },
    { type: 'select', selection: { kind: 'group', number: 20 } },
  ]);
});

test('translated rows use a stable ID tie-break and preserve sparse order in the dropdown', () => {
  const tree = new AromaTree({
    color: '',
    children: ['z', 'b', 'a'].map((id, i) => ({
      id,
      kind: 'leaf',
      color: '',
      en: id,
      ua: i ? 'Інжир' : 'Яблуко',
    })),
  });
  const { dispatch } = inspect(
    { tracking: true, tree, groups: [{ number: 3, picks: ['a', 'b', 'z'], fields: [] }] },
    {},
    'ua',
  );
  expect(screen.getAllByRole('option').map((o) => (o as HTMLOptionElement).value)).toEqual([
    '',
    'a',
    'b',
    'z',
  ]);
  const names = screen.getAllByRole('rowheader');
  expect(names.map((h) => h.textContent)).toEqual(['Інжир', 'Інжир', 'Яблуко']);
  fireEvent.click(within(names[1]).getByRole('button'));
  expect(dispatch).toHaveBeenCalledWith({ type: 'select', selection: { kind: 'aroma', id: 'b' } });
  expect(headers()).toEqual(['Аромат', '3']);
});

test('untracked sessions have a single unnamed column without sequence controls', () => {
  const { update, dispatch } = inspect(profileFixtures.session);
  expect(headers()).toEqual(['Aroma']);
  expect(screen.queryByRole('button', { name: /Play|All|Infusion/ })).toBeNull();
  fireEvent.click(button('Lemon · Intensity 3 of 5 · Distinct note'));
  expect(dispatch).toHaveBeenCalledWith({
    type: 'select',
    selection: { kind: 'cell', id: '0', number: undefined },
  });
  update({ panel: 'infusions' });
  const pane = screen.getByRole('tabpanel');
  expect(pane.textContent).toContain('Lemon · Rose');
  expect(pane.textContent).not.toContain('0');
  expect(within(pane).queryByRole('button')).toBeNull();
});

test('an empty working number does not create an observation or playback sequence', () => {
  const { dispatch } = inspect(profileFixtures.empty, { selection: { kind: 'group', number: 6 } });
  expect(headers()).toEqual(['Aroma']);
  expect(status()).toContain('Infusion 6');
  expect(screen.getByRole('combobox').hasAttribute('disabled')).toBe(true);
  expect(screen.queryAllByRole('rowheader')).toHaveLength(0);
  fireEvent.click(button('Play'));
  expect(dispatch).not.toHaveBeenCalled();
  expect(screen.getByText('Select an aroma on the full wheel to start your profile.')).toBeTruthy();
});

test('inner picks stay readable with no rated or traceable rows', () => {
  const { update } = inspect(profileFixtures.inner, { selection: { kind: 'group', number: 1 } });
  expect(screen.queryByRole('rowheader')).toBeNull();
  expect(status()).toContain('Fresh · Sweet');
  expect(status()).not.toContain('Intensity');
  update({ panel: 'infusions' });
  expect(button(/^Infusion 1/).textContent).toContain('Fresh · Sweet');
});
