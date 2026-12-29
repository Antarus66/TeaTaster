import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  WheelAvailability,
  type WheelAction,
  type WheelRow,
  type OrderResult,
} from '@/design-system/organisms/WheelAvailability/WheelAvailability';

const initial: WheelRow[] = [
  { id: '4', key: 'shino', name: 'Shino', style: 'shino', enabled: true, primary: true },
  {
    id: '1',
    key: 'minimal',
    name: 'Glazed Cup',
    style: 'minimalist',
    artwork_version: 2,
    enabled: true,
    primary: false,
  },
  { id: '2', key: 'room', name: 'Tea Room', style: 'classic', enabled: true, primary: false },
  { id: '3', key: 'lotus', name: 'Lotus folio', style: 'lotus', enabled: true, primary: false },
  {
    id: '5',
    key: 'cloudy-mountains',
    name: 'Cloudy Mountains',
    style: 'cloudy-mountains',
    artwork_version: 1,
    enabled: true,
    primary: false,
  },
  {
    id: '6',
    key: 'citrus',
    name: 'Citrus',
    style: 'citrus',
    artwork_version: 1,
    enabled: true,
    primary: false,
  },
  { id: 'brush', style: 'brush', enabled: true, primary: false },
  { id: 'ripple', style: 'ripple', enabled: false, primary: false },
  { id: 'folds', style: 'folds', enabled: true, primary: false },
];
type Demo = {
  embedded?: boolean;
  error?: boolean;
  result?: OrderResult | 'pending';
  choices?: WheelRow[];
};
function Screen({ embedded, error = false, result = 'saved', choices = initial }: Demo) {
  const [rows, setRows] = useState(choices);
  const [revision, reset] = useState(0);
  const save = async (): Promise<OrderResult> =>
    result === 'pending' ? new Promise(() => {}) : result;
  function refresh(stale: boolean) {
    if (stale) setRows([...initial.slice(2), ...initial.slice(0, 2)]);

    reset(revision + 1);
  }
  function change(id: string, action: WheelAction) {
    if (error) return;

    setRows(
      rows.map((row) => {
        if (action === 'default') return { ...row, primary: id === row.id };

        return id === row.id ? { ...row, enabled: action === 'enable' } : row;
      }),
    );
  }
  return (
    <WheelAvailability
      embedded={embedded}
      key={revision}
      conflict={revision > 0 && result === 'conflict'}
      onReorder={save}
      onRefresh={refresh}
      rows={rows}
      onChange={change}
      error={error}
    />
  );
}
const meta = {
  title: 'Pages/Administration/Wheel availability',
  component: Screen,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Screen>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Desktop: Story = {};
export const Phone: Story = { globals: { locale: 'ua', viewport: { value: 'phone' } } };
export const Rejected: Story = { args: { error: true }, globals: { locale: 'cs' } };
export const ChangeDefault: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('switch', { name: 'Shino' })).toBeDisabled();
    await waitFor(async () =>
      expect(
        canvasElement.querySelector('[data-id="1"] svg[data-flowing=true]'),
      ).toBeInTheDocument(),
    );
    const citrus = canvas.getByRole('switch', { name: 'Citrus' });
    await expect(citrus).toBeChecked();
    await waitFor(async () =>
      expect(
        canvasElement.querySelector('[data-id="6"] svg[data-artwork=citrus]'),
      ).toBeInTheDocument(),
    );
    await userEvent.click(citrus);
    await expect(citrus).not.toBeChecked();
    await userEvent.click(citrus);
    await expect(citrus).toBeChecked();
    const room = canvas.getByRole('switch', { name: 'Tea Room' });
    await userEvent.click(room);
    await expect(room).not.toBeChecked();
    await userEvent.click(room);
    await userEvent.click(canvas.getByRole('button', { name: /Set as default · Tea Room/ }));
    await expect(room).toBeDisabled();
    await expect(canvas.getByRole('switch', { name: 'Shino' })).toBeEnabled();
  },
};

export const CloudyMountains: Story = {
  play: async ({ canvasElement, canvas, userEvent }) => {
    await waitFor(async () =>
      expect(
        canvasElement.querySelector('[data-id="5"] svg[data-artwork=cloudy-mountains] image'),
      ).toBeInTheDocument(),
    );
    await userEvent.click(
      canvas.getByRole('button', { name: /Set as default · Cloudy Mountains/ }),
    );
    await expect(canvas.getByRole('switch', { name: 'Cloudy Mountains' })).toBeDisabled();
    await expect(canvas.getByRole('switch', { name: 'Shino' })).toBeEnabled();
  },
};

const move: Story['play'] = async ({ canvas, userEvent }) => {
  const handle = canvas.getByRole('button', { name: /Citrus.*4\/4/ });
  await userEvent.click(handle);
  await userEvent.click(canvas.getByRole('button', { name: /Shino.*1\/4/ }));
};
export const Reordered: Story = {
  play: async (context) => {
    await move(context);
    const citrus = context.canvas.getByRole('button', { name: /Citrus.*1\/4/ });
    await waitFor(async () => expect(citrus).toHaveFocus());
    await expect(context.canvas.getByText(/Order saved/)).toBeVisible();
  },
};
export const Saving: Story = { args: { result: 'pending' }, play: move };
export const FailedOrder: Story = {
  args: { result: 'rejected' },
  play: move,
  globals: { locale: 'cs' },
};
export const Conflict: Story = { args: { result: 'conflict' }, play: move };
export const Unconfirmed: Story = {
  args: { result: 'unknown' },
  play: move,
  globals: { locale: 'ua', viewport: { value: 'phone' } },
};
export const Single: Story = { args: { choices: [initial[0]] } };
export const Empty: Story = { args: { choices: [] } };

const named: WheelRow = {
  id: '11',
  key: 'spring',
  name: 'Spring',
  style: 'brush',
  composition: 'TeaWheel',
  artwork_version: 1,
  premium: true,
  enabled: true,
  primary: false,
};
export const Named: Story = {
  args: {
    embedded: true,
    choices: [initial[0], named, { ...named, id: '12', key: 'summer', name: 'Summer' }],
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('main')).toBeNull();
    await expect(canvas.getByRole('heading', { level: 2 })).toBeVisible();
    await expect(canvas.getByRole('switch', { name: 'Summer' })).toBeChecked();
    await expect(canvas.queryByRole('button', { name: /Set as default/ })).toBeNull();
  },
};
