import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  WheelAvailability,
  type WheelAction,
  type WheelRow,
} from '@/design-system/organisms/WheelAvailability/WheelAvailability';

const initial: WheelRow[] = [
  {
    id: '1',
    key: 'minimal',
    name: 'Glazed Cup',
    style: 'minimalist',
    artwork_version: 2,
    enabled: true,
    primary: true,
  },
  { id: '2', key: 'room', name: 'Tea Room', style: 'classic', enabled: true, primary: false },
  { id: '3', key: 'lotus', name: 'Lotus folio', style: 'lotus', enabled: false, primary: false },
  { id: '4', key: 'shino', name: 'Shino', style: 'shino', enabled: true, primary: false },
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
function Screen({ error = false }: { error?: boolean }) {
  const [rows, setRows] = useState(initial);
  function change(id: string, action: WheelAction) {
    if (error) return;

    setRows(
      rows.map((row) => {
        if (action === 'default') return { ...row, primary: id === row.id };

        return id === row.id ? { ...row, enabled: action === 'enable' } : row;
      }),
    );
  }
  return <WheelAvailability rows={rows} onChange={change} error={error} />;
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
    await expect(canvas.getByRole('switch', { name: 'Glazed Cup' })).toBeDisabled();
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
    await expect(canvas.getByRole('switch', { name: 'Glazed Cup' })).toBeEnabled();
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
    await expect(canvas.getByRole('switch', { name: 'Glazed Cup' })).toBeEnabled();
  },
};
