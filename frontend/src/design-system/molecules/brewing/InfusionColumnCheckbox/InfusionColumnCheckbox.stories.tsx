import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { expect } from 'storybook/test';

import { InfusionColumnCheckbox, type InfusionColumnCheckboxProps } from '@/design-system';

type State = InfusionColumnCheckboxProps['state'];

function Example({ initial }: { initial: State }) {
  const { t } = useTranslation();
  const [state, setState] = useState(initial);
  const selected = { none: 0, mixed: 2, all: 6 }[state];
  const label = t(state === 'all' ? 'ui.clearInfusionColumn' : 'ui.selectInfusionColumn', {
    number: 20,
    selected,
    total: 6,
  });
  const update = (_number: number, checked: boolean) => setState(checked ? 'all' : 'none');

  return <InfusionColumnCheckbox number={20} state={state} label={label} onChange={update} />;
}

const meta = {
  title: 'Molecules/Infusion column checkbox',
  component: Example,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = { args: { initial: 'none' } };
export const Mixed: Story = {
  args: { initial: 'mixed' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBePartiallyChecked();
  },
};
export const Checked: Story = { args: { initial: 'all' } };
export const Keyboard: Story = {
  args: { initial: 'none' },
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByRole('checkbox');
    box.focus();
    await userEvent.keyboard('{Enter}');
    await expect(box).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
    await expect(box).toHaveFocus();
  },
};
