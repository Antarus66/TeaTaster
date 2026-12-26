import React, { useState } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

import {
  AllControl,
  CameraControls,
  ProfileAroma,
  ProfileNumber,
  TabPanel,
  Tabs,
  TraceSelect,
} from '@/design-system';
import i18n from '@/shared/i18n';
import { cameraLabels, occurrenceLabel } from '@/design-system/labels/profile';
import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

afterEach(cleanup);

function Group({ id, names, placement }) {
  const [value, select] = useState(names[0]);

  const options = names.map((label) => ({ label, value: label }));

  return (
    <>
      <Tabs
        id={id}
        placement={placement}
        label={id}
        value={value}
        onChange={select}
        items={options}
      />
      <TabPanel id={id} value={value}>
        {value}
      </TabPanel>
    </>
  );
}

test('each tablist moves its own selection, focus and linked panel inside a form', () => {
  const submit = vi.fn((event) => event.preventDefault());
  render(
    <form onSubmit={submit}>
      <Group id="view" placement="header" names={['Wheel', 'Plan', 'Tower']} />
      <Group id="data" placement="panel" names={['Table', 'Infusions']} />
    </form>,
  );

  function selected(group, name) {
    const tabs = within(screen.getByRole('tablist', { name: group }));
    const tab = tabs.getByRole('tab', { selected: true });
    const panel = screen.getByRole('tabpanel', { name });
    expect(tab.textContent).toBe(name);
    expect(tabs.getAllByRole('tab').filter((el) => el.tabIndex === 0)).toEqual([tab]);
    expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
    expect(tab.getAttribute('aria-controls')).toBe(panel.id);

    return tab;
  }

  selected('view', 'Wheel').focus();

  for (const [key, name] of [
    ['ArrowLeft', 'Tower'],
    ['ArrowRight', 'Wheel'],
    ['ArrowRight', 'Plan'],
    ['End', 'Tower'],
    ['Home', 'Wheel'],
  ]) {
    fireEvent.keyDown(document.activeElement, { key });
    expect(selected('view', name)).toBe(document.activeElement);
    selected('data', 'Table');
  }

  fireEvent.click(screen.getByRole('tab', { name: 'Infusions' }));
  expect(selected('data', 'Infusions')).toBe(document.activeElement);
  fireEvent.keyDown(document.activeElement, { key: 'ArrowRight' });
  expect(selected('data', 'Table')).toBe(document.activeElement);
  selected('view', 'Wheel');
  expect(submit).not.toHaveBeenCalled();
});

test('trace and occurrence actions preserve the selected identity until the caller updates it', () => {
  const act = vi.fn();
  const t = i18n.getFixedT('en');
  const label = occurrenceLabel(t, 'Lemon', 20, 4);
  const controls = (disabled) => {
    const submitForm = () => act('submit');

    const selectLevel = () => act('level');

    const selectRow = () => act('row');

    const selectCell = () => act('cell');

    const selectAll = () => act('all');

    return (
      <form onSubmit={submitForm}>
        <TraceSelect
          options={[
            { id: 'a', label: 'Lemon' },
            { id: 'b', label: 'Lemon' },
          ]}
          value="a"
          label="Trace"
          summary="20"
          onChange={act}
          disabled={disabled}
        />
        <ProfileNumber
          variant="level"
          number={20}
          label="Infusion 20"
          active
          highlighted
          onClick={selectLevel}
          disabled={disabled}
        />
        <ProfileAroma
          label="Lemon"
          color="yellow"
          active={false}
          onClick={selectRow}
          disabled={disabled}
        />
        <ProfileAroma
          variant="cell"
          label={label}
          color="yellow"
          active={false}
          onClick={selectCell}
          disabled={disabled}
        />
        <AllControl label={t('profile.all')} all={false} onAll={selectAll} disabled={disabled} />
      </form>
    );
  };
  const { rerender } = render(controls(false));
  const select = screen.getByRole('combobox', { name: 'Trace' });
  fireEvent.change(select, { target: { value: 'b' } });
  expect(select.value).toBe('a');
  const actions = ['Infusion 20', 'Lemon', label, 'All'].map((name) =>
    screen.getByRole('button', { name }),
  );
  expect(screen.getAllByRole('button', { pressed: true })).toEqual([actions[0]]);
  actions.forEach((action) => fireEvent.click(action));
  rerender(controls(true));
  expect(select.disabled).toBe(true);
  fireEvent.change(select, { target: { value: 'b' } });
  actions.forEach((action) => fireEvent.click(action));
  expect(act.mock.calls.flat()).toEqual(['b', 'level', 'row', 'cell', 'all']);
});

test('a zoom limit and independent checked toggles only send eligible camera actions', () => {
  const act = vi.fn();
  const props = {
    labels: cameraLabels(i18n.getFixedT('ua')),
    onZoomOut: () => act('out'),
    onZoomIn: () => act('in'),
    onReset: () => act('reset'),
    zoomInDisabled: true,
    names: { checked: true, onChange: (checked) => act(['names', checked]) },
    infusions: { checked: false, onChange: (checked) => act(['infusions', checked]) },
  };
  const { rerender } = render(<CameraControls {...props} />);
  const click = () => {
    for (const name of ['Збільшити', 'Зменшити', 'Початковий вигляд']) {
      fireEvent.click(screen.getByRole('button', { name }));
    }

    for (const name of ['Назви', 'Проливи']) {
      fireEvent.click(screen.getByRole('checkbox', { name }));
    }
  };
  click();
  expect(screen.getByRole('checkbox', { checked: true }).closest('label').textContent).toBe(
    'Назви',
  );
  rerender(<CameraControls {...props} disabled />);
  click();
  expect(act.mock.calls.flat()).toEqual(['out', 'reset', ['names', false], ['infusions', true]]);
});

test.each([
  [
    'en',
    'Lemon',
    'Infusion 3',
    'Intensity 4 of 5 · Leading note',
    'Intensity unset, shown at 4 of 5',
  ],
  [
    'ua',
    'Лимон',
    'Пролив 3',
    'Інтенсивність 4 з 5 · Провідна нота',
    'Інтенсивність не вказано, показано на рівні 4 з 5',
  ],
])(
  'inspection in %s distinguishes a recorded 4 from an unscored pick',
  (lang, name, group, scored, missing) => {
    const t = i18n.getFixedT(lang);
    expect(occurrenceLabel(t, name, 3, 4)).toBe([name, group, scored].join(' · '));
    expect(occurrenceLabel(t, name, 3)).toBe([name, group, missing].join(' · '));
    expect(occurrenceLabel(t, name)).toBe([name, missing].join(' · '));
    expect(occurrenceLabel(t, name, 0)).toBe([name, missing].join(' · '));
  },
);

test('both dictionaries cover the view, camera, selection and recovery labels', () => {
  expect(en.profile.tower).toBe('Taste evolution 3D');
  expect(ua.profile.tower).toBe('Розвиток смаку 3D');
  expect(Object.keys(en.profile).sort()).toEqual(Object.keys(ua.profile).sort());

  for (const [key, value] of Object.entries(ua.profile)) {
    expect(value, key).toMatch(/[а-яіїєґ]/i);
  }
});
