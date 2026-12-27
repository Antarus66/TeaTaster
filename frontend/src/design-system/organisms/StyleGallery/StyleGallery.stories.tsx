import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fireEvent, within } from 'storybook/test';
import { useState } from 'react';
import { StyleGallery } from '@/design-system/organisms/StyleGallery/StyleGallery';
import type { TastingStyle } from '@/design-system/profile/styles/catalog';

function Gallery({ granted = false }: { granted?: boolean }) {
  const [style, change] = useState<TastingStyle>('classic');
  return <StyleGallery granted={granted} style={style} change={change} />;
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
export const Unlocked: Story = { args: { granted: true }, play: open };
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
