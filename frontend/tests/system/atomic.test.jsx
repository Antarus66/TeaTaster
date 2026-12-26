import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';

import * as UI from '@/design-system';

afterEach(cleanup);

test('strength is announced once and its marker never removes an occurrence', () => {
  const remove = vi.fn();
  const intensity = { value: 4, label: 'Intensity 4 of 5 · Leading note' };
  render(
    <UI.ChipList>
      <UI.FlavorChip
        variant="live"
        id="r"
        infusion={1}
        label="Rose"
        color="pink"
        removeLabel="Remove Rose · Infusion 1"
        intensity={intensity}
        onRemove={remove}
      />
      <UI.FlavorChip variant="review" label="Rose" color="pink" intensity={intensity} />
      <UI.FlavorChip variant="history" label="Rose" color="pink" />
    </UI.ChipList>,
  );
  const button = screen.getByRole('button', {
    name: 'Remove Rose · Infusion 1 · ' + intensity.label,
  });
  expect(screen.getByRole('img', { name: 'Rose · ' + intensity.label }).tabIndex).toBe(-1);
  const markers = screen.getAllByText('4');
  expect(markers).toHaveLength(2);
  markers[0].click();
  const hit = document.elementFromPoint;
  try {
    document.elementFromPoint = () => markers[0];
    fireEvent.pointerDown(button);
    fireEvent.click(button, { detail: 1 });
  } finally {
    document.elementFromPoint = hit;
  }
  expect(remove).not.toHaveBeenCalled();
  button.click();
  expect(remove).toHaveBeenCalledExactlyOnceWith('r', 1);
});

test('inventory remains discoverable without route providers', () => {
  const docs = readFileSync('src/design-system/Components.md', 'utf8');

  for (const name of Object.keys(UI)) {
    expect(docs).toMatch(new RegExp('\\b' + name + '\\b'));
  }
});

test('fields and action semantics', () => {
  const click = vi.fn();
  const submit = vi.fn((e) => e.preventDefault());
  render(
    <UI.Panel>
      <form id="a" onSubmit={submit}>
        <UI.FormField label="Tea" error="Missing">
          <UI.Input />
        </UI.FormField>
        <UI.Button busy onClick={click}>
          Saving
        </UI.Button>
        <UI.IconButton aria-label="Show" onClick={click}>
          +
        </UI.IconButton>
      </form>
      <UI.Button type="submit" form="a">
        Apply
      </UI.Button>
    </UI.Panel>,
  );
  const field = screen.getByLabelText('Tea');
  expect(field.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
  expect(field.getAttribute('aria-invalid')).toBe('true');
  screen.getByText('Saving').click();
  const button = screen.getByLabelText('Show');
  button.focus();
  expect(document.activeElement).toBe(button);
  button.click();
  expect(click).toHaveBeenCalledTimes(1);
  expect(submit).not.toHaveBeenCalled();
  screen.getByText('Apply').click();
  expect(submit).toHaveBeenCalledOnce();
});

test('controlled chips keep occurrence identity', () => {
  const remove = vi.fn();
  const label = 'Троянда '.repeat(30);

  const chips = [1, 2].map((n) => (
    <UI.FlavorChip
      key={n}
      variant="live"
      id="r"
      infusion={n}
      label={label}
      color="pink"
      removeLabel={'Remove ' + n}
      onRemove={remove}
    />
  ));

  render(
    <UI.ChipList>
      {chips}
      <UI.FilterChip criterion="Type" value="Green" removeLabel="Clear" onRemove={remove} />
    </UI.ChipList>,
  );
  screen.getByLabelText('Remove 2').click();
  expect(remove).toHaveBeenCalledWith('r', 2);
  screen.getByLabelText('Clear').click();
  expect(remove).toHaveBeenLastCalledWith('Type');
});

test('removable chips have one named action each and saved choices stay inert', () => {
  const remove = vi.fn();
  const submit = vi.fn((event) => event.preventDefault());
  const lemon = { label: 'Лимон', color: 'yellow' };
  render(
    <form onSubmit={submit}>
      <UI.FlavorChip
        {...lemon}
        variant="live"
        id="lemon"
        infusion={2}
        removeLabel="Прибрати Лимон · Пролив 2"
        onRemove={remove}
      />
      <UI.FilterChip
        criterion="Тип"
        value="Улун"
        removeLabel="Прибрати Тип · Улун"
        onRemove={remove}
      />
      <UI.FlavorChip {...lemon} variant="review" />
      <UI.FlavorChip {...lemon} variant="history" />
    </form>,
  );
  expect(screen.getAllByRole('button')).toHaveLength(2);

  for (const name of ['Прибрати Лимон · Пролив 2', 'Прибрати Тип · Улун']) {
    const action = screen.getByRole('button', { name });
    expect(action.title).toBe(name);
    expect(action.type).toBe('button');
    expect(action.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  }

  const [live, review, history] = screen.getAllByText('Лимон');
  live.click();
  fireEvent.click(screen.getByText('Тип · Улун').parentElement.querySelector('svg'));
  review.click();
  history.click();
  expect(remove.mock.calls).toEqual([['lemon', 2], ['Тип']]);
  expect(submit).not.toHaveBeenCalled();
});

test('rating and number bounds', () => {
  const change = vi.fn();
  render(
    <>
      <UI.Rating label="Rating" value={4} onChange={change} />
      <UI.NumberStepper
        value={1}
        label="Number"
        previousLabel="Previous"
        nextLabel="Next"
        onChange={change}
      />
    </>,
  );
  screen.getByLabelText('Rating 4').click();
  expect(change).toHaveBeenCalledWith(null);
  screen.getByLabelText('Previous').click();

  for (const value of ['21', '1.5', '7']) {
    const el = screen.getByRole('spinbutton');
    fireEvent.change(el, { target: { value } });
    fireEvent.blur(el);
  }

  expect(change.mock.calls).toEqual([[null], [7]]);
});

test('brewing and active group selection', () => {
  const fields = [{ key: 'temp', label: 'Temp', value: 80, unit: '°C' }];
  const change = vi.fn();
  render(
    <UI.InfusionGroup heading="Infusion" current>
      <UI.InfusionSelector current={1} numbers={[1, 2]} onChange={change} label="Group" />
      <UI.BrewingFields fields={fields} title="Water" onChange={change} />
      <UI.BrewingSummary fields={fields} empty="None" />
    </UI.InfusionGroup>,
  );
  screen.getByText('2').click();
  expect(change).toHaveBeenCalledWith(2);
  fireEvent.change(screen.getByLabelText('Temp, °C'), { target: { value: '90' } });
  expect(change).toHaveBeenCalledWith('temp', '90');
  expect(screen.getByText('80 °C')).toBeTruthy();
});

test('pressed card in dialog restores focus after dismissal', async () => {
  function Sample() {
    const [open, set] = React.useState(false);

    const openDialog = () => set(true);

    const closeDialog = () => set(false);

    return (
      <UI.Panel>
        <UI.Button onClick={openDialog}>Open</UI.Button>
        <UI.Dialog open={open} aria-label="Review" onClose={closeDialog}>
          <UI.RecordCard>
            <UI.Button autoFocus aria-pressed>
              <UI.FlavorChip variant="review" label="Lemon" color="yellow" />
            </UI.Button>
          </UI.RecordCard>
        </UI.Dialog>
      </UI.Panel>
    );
  }

  render(<Sample />);
  const trigger = screen.getByText('Open');
  trigger.focus();
  fireEvent.click(trigger);
  const card = screen.getByRole('button', { name: 'Lemon' });
  expect(card.querySelector('button,[tabindex]')).toBeNull();
  expect(document.activeElement).toBe(card);
  fireEvent.keyDown(card, { key: 'Escape' });
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});

test('compact fields keep independent labels, defaults and measurement semantics', () => {
  const change = vi.fn();
  render(
    <>
      <UI.Input aria-label="Regular" />
      <UI.FormField label="Tea" action={<UI.Button>New tea</UI.Button>}>
        <UI.Select density="compact">
          <option>Oolong</option>
        </UI.Select>
      </UI.FormField>
      <UI.BrewingFields
        inline
        min={0.000001}
        title="Brewing"
        fields={[{ key: 'volume', value: '150', label: 'Water (ml)', unit: '' }]}
        onChange={change}
      />
    </>,
  );
  expect(screen.getByLabelText('Regular').className).not.toContain('compact');
  expect(screen.getByLabelText('Tea').className).toContain('compact');
  expect(screen.getByText('New tea').type).toBe('button');
  const volume = screen.getByLabelText('Water (ml)');
  expect(volume.className).toContain('compact');
  expect(volume.min).toBe('0.000001');
  fireEvent.change(volume, { target: { value: '125' } });
  expect(change).toHaveBeenCalledWith('volume', '125');
});

test('slider previews four when unset and commits only an explicit selection', () => {
  const change = vi.fn();
  const cancel = vi.fn();
  const submit = vi.fn((e) => e.preventDefault());
  const labels = ['Unset', 'Faint', 'Hint', 'Distinct', 'Leading', 'Dominant'];
  const show = (value) => (
    <form onSubmit={submit}>
      <UI.IntensitySlider
        label="Intensity · Rose"
        value={value}
        labels={labels}
        onChange={change}
        onCancel={cancel}
      />
    </form>
  );
  const { rerender } = render(show(undefined));
  const input = screen.getByRole('slider', { name: 'Intensity · Rose' });
  input.focus();
  expect(document.activeElement).toBe(input);
  expect(input.value).toBe('4');
  fireEvent.keyDown(input, { key: 'Escape' });
  expect(cancel).toHaveBeenCalledOnce();
  expect(change).not.toHaveBeenCalled();
  rerender(show(2));

  for (const [i, label] of labels.entries()) {
    fireEvent.change(input, { target: { value: String(i) } });
    expect(input.getAttribute('aria-valuetext')).toBe(i + ' · ' + label);
    expect(screen.getByText(label)).toBeTruthy();
  }

  expect(change).not.toHaveBeenCalled();
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.keyDown(input, { key: ' ' });
  fireEvent.keyDown(input, { key: '0' });
  expect(change.mock.calls).toEqual([[5], [2], [undefined]]);
  expect(submit).not.toHaveBeenCalled();
});
