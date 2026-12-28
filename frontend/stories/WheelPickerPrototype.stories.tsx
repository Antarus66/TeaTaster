// Disposable Explore R4. Square desktop cards play the sample journey only on hover.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { Study } from '@stories/WheelPickerPrototype/Study';

const meta = {
  title: 'Pages/Prototypes/Wheel picker',
  component: Study,
  parameters: { layout: 'fullscreen' },
  args: { pickerEnabled: true, administrator: false, inProgress: false },
  render: (args) => <Study key={[args.inProgress, args.savedPremium].join('-')} {...args} />,
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;

const openPicker: Story['play'] = async ({ canvasElement, userEvent }) => {
  const trigger = canvasElement.querySelector<HTMLButtonElement>('[data-open=picker]');

  if (!trigger) return;

  await userEvent.click(trigger);
  const dialog = await within(document.body).findByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.querySelectorAll('[data-choose]')).toHaveLength(3);
  await expect(dialog.querySelector('[data-choose="lotus"]')).toBeEnabled();

  await expect(dialog.querySelectorAll('[data-preview]')).toHaveLength(6);
};

export const D: Story = {
  name: 'D · Existing Style gallery',
  args: { inProgress: true, savedPremium: false },
  argTypes: { savedPremium: { control: 'boolean', name: 'Review after premium access ends' } },
  play: openPicker,
};
