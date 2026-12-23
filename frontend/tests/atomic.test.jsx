import React from 'react';
import { test, expect, vi, afterEach } from 'vitest';
import { render, cleanup, screen, fireEvent, waitFor } from '@testing-library/react';
import * as UI from '../design-system';
import { readFileSync } from 'node:fs';
afterEach(cleanup);
test('inventory remains discoverable without route providers', () => {
  const docs = readFileSync('design-system/Components.md', 'utf8');
  for (const name of Object.keys(UI)) expect(docs).toMatch(new RegExp('\\b' + name + '\\b'));
});
test('fields and action semantics', () => {
  const click = vi.fn(),
    submit = vi.fn((e) => e.preventDefault());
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
  const remove = vi.fn(),
    label = 'Троянда '.repeat(30);
  render(
    <UI.ChipList>
      {[1, 2].map((n) => (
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
      ))}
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
    return (
      <UI.Panel>
        <UI.Button onClick={() => set(true)}>Open</UI.Button>
        <UI.Dialog open={open} aria-label="Review" onClose={() => set(false)}>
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
        <UI.Select density="compact"><option>Oolong</option></UI.Select>
      </UI.FormField>
      <UI.BrewingFields inline min={0.000001} title="Brewing"
        fields={[{ key: 'volume', value: '150', label: 'Water (ml)', unit: '' }]}
        onChange={change} />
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
