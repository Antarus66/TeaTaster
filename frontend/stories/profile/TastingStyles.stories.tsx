import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, waitFor, within } from 'storybook/test';
import { LiveFixture, liveDraft } from '@stories/tasting/LiveFixture';
import { profileDraft } from '@stories/profile/profileFixtures';
import { artwork, type TastingStyle } from '@/design-system/profile/styles/catalog';

const meta = {
  title: 'Pages/Tasting styles',
  component: LiveFixture,
  parameters: { layout: 'fullscreen' },
  args: { draft: profileDraft() },
} satisfies Meta<typeof LiveFixture>;

export default meta;
type Story = StoryObj<typeof meta>;
function apply(key: TastingStyle): Story['play'] {
  return async ({ canvasElement, userEvent }) => {
    const trigger = await waitFor(() => {
      const action = canvasElement.querySelector<HTMLButtonElement>('[data-trigger=gallery]');

      if (!action) throw new Error('Missing style action');

      return action;
    });
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('dialog');
    await userEvent.click(dialog.querySelector<HTMLButtonElement>('[data-style=' + key + ']')!);
    await waitFor(() =>
      expect(canvasElement.querySelector('svg[data-artwork]')).toHaveAttribute(
        'data-artwork',
        artwork[key],
      ),
    );
  };
}
export const Free: Story = {};
export const Guest: Story = { args: { draft: { ...liveDraft, owner: 'guest' } } };
export const LotusFolio: Story = { play: apply('lotus') };
export const Unlocked: Story = { args: { granted: true } };
export const InkCurrents: Story = { args: { granted: true }, play: apply('brush') };
export const MountainFan: Story = { args: { granted: true }, play: apply('folds') };
export const Phone: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  play: apply('lotus'),
};
export const FailedRefresh: Story = { args: { granted: true, sessionFailed: true } };

export const StylesOff: Story = { args: { granted: true, stylesEnabled: false } };
