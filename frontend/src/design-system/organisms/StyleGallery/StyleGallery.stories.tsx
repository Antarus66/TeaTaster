import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent, within } from 'storybook/test';
import { useState } from 'react';
import { StyleGallery } from '@/design-system/organisms/StyleGallery/StyleGallery';
import type { WheelOption, WheelPreviewKey } from '@/shared/types/wheel';

const options: WheelOption[] = [
  { id: 3, key: 'minimal', name: 'Minimalist', style: 'minimalist', artwork_version: 1 },
  { id: 1, key: 'room', name: 'T room', style: 'classic', artwork_version: 1 },
  { id: 2, key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 1 },
  { id: 5, key: 'shino', name: 'Shino', style: 'shino', artwork_version: 1 },
];

function Gallery({ previews }: { previews?: WheelPreviewKey[] }) {
  const [edition, choose] = useState(options[0]);
  return <StyleGallery edition={edition} picker={{ options, choose, previews }} />;
}
const meta = { title: 'Organisms/Style gallery', component: Gallery } satisfies Meta<
  typeof Gallery
>;
export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone' }, locale: 'ua' };
const open: Story['play'] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole('button'));
  await within(document.body).findByRole('dialog');
};
export const Free: Story = { play: open };
export const SelectLotus: Story = {
  play: async (context) => {
    await open(context);
    const dialog = await within(document.body).findByRole('dialog');
    await context.userEvent.click(within(dialog).getByRole('button', { name: /Lotus folio/ }));
    await expect(
      await context.canvas.findByRole('button', { name: /Wheel Lotus folio/ }),
    ).toBeVisible();
  },
};
export const Phone: Story = { globals: phone, play: open };
const preview: Story['play'] = async (context) => {
  await open(context);
  const dialog = await within(document.body).findByRole('dialog');
  await context.userEvent.click(dialog.querySelector<HTMLButtonElement>('[data-style=brush]')!);
  await expect(await within(dialog).findByRole('img')).toHaveAttribute('draggable', 'false');
};
export const Sample: Story = { play: preview };
export const CzechSample: Story = { play: preview, globals: { ...phone, locale: 'cs' } };
export const MissingImage: Story = {
  play: async (context) => {
    await preview(context);
    const img = await within(document.body).findByRole('img');
    await fireEvent.error(img);
  },
};

export const NoPremium: Story = { args: { previews: [] }, play: open };
export const SinglePreview: Story = { args: { previews: ['brush'] }, play: preview };
