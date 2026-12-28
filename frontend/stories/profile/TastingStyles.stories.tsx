import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { LiveFixture, catalog, liveDraft, flowingDraft } from '@stories/tasting/LiveFixture';

const meta = {
  title: 'Pages/Tasting wheels',
  component: LiveFixture,
  parameters: { layout: 'fullscreen' },
  args: { draft: catalog.draft },
} satisfies Meta<typeof LiveFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

async function open(canvas: HTMLElement) {
  const action = await waitFor(() => {
    const trigger = canvas.querySelector<HTMLButtonElement>('[data-trigger=gallery]');

    if (!trigger) throw new Error('Missing wheel action');

    return trigger;
  });
  await userEvent.click(action);
  const dialog = await within(document.body).findByRole('dialog');
  await expect(dialog.querySelectorAll('[data-choose]')).toHaveLength(4);
  await expect(dialog.querySelectorAll('[data-style]')).toHaveLength(7);
  return dialog;
}

function apply(style: string, undo = false): Story['play'] {
  return async ({ canvasElement }) => {
    const dialog = await open(canvasElement);
    const option = dialog.querySelector<HTMLButtonElement>('[data-style=' + style + ']');

    if (!option) throw new Error('Missing wheel');

    await userEvent.click(option);
    const drawing = () => canvasElement.querySelector('svg[data-artwork]');
    await waitFor(() => expect(drawing()).toHaveAttribute('data-artwork', style));

    if (style !== 'minimalist') return;

    const restore = await waitFor(() => {
      const button = canvasElement.querySelector<HTMLButtonElement>('[data-undo]');

      if (!button) throw new Error('Missing restore action');

      return button;
    });

    if (undo) {
      await userEvent.click(restore);
      await waitFor(() => expect(drawing()).toHaveAttribute('data-artwork', 'classic'));
      await expect(canvasElement.querySelector('[data-missing]')).toBeNull();
    }
  };
}

export const Free: Story = {};
export const Guest: Story = { args: { draft: { ...catalog.draft, owner: 'guest' } } };
export const Desktop: Story = {
  play: async ({ canvasElement }) => {
    await open(canvasElement);
  },
};
export const Phone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: Desktop.play,
};
export const CloudyMountains: Story = {
  args: { draft: flowingDraft },
  play: apply('cloudy-mountains'),
};
export const LotusFolio: Story = { play: apply('lotus') };
export const LegacyDraft: Story = { args: { draft: liveDraft }, play: apply('lotus') };
export const RemovedAromas: Story = { args: { draft: catalog.room }, play: apply('minimalist') };
export const Restore: Story = {
  args: { draft: catalog.room },
  globals: { locale: 'ua' },
  play: apply('minimalist', true),
};
export const PreviewOnly: Story = {
  args: { granted: true },
  play: async ({ canvasElement }) => {
    const dialog = await open(canvasElement);
    const button = dialog.querySelector<HTMLButtonElement>('[data-style=brush]');

    if (!button) throw new Error('Missing sample');

    await userEvent.click(button);
    await waitFor(() => expect(dialog.querySelector('[data-print=brush]')).toBeVisible());
    await waitFor(() => expect(dialog.parentElement).toHaveStyle({ opacity: '1' }));
  },
};
export const FailedRefresh: Story = { args: { granted: true, sessionFailed: true } };
export const StylesOff: Story = { args: { granted: true, stylesEnabled: false } };
