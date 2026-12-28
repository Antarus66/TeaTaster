import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';

import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/inspection';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

function Sample({ review = false }: { review?: boolean }) {
  const [picked, set] = useState(['sample-3-9', 'lemon']);
  return (
    <FlowingProvider>
      <FamilyBrowser
        tree={flowingTree}
        selected={picked}
        onPick={
          review
            ? undefined
            : (note) =>
                set((ids) =>
                  ids.includes(note.id) ? ids.filter((id) => id !== note.id) : [...ids, note.id],
                )
        }
      />
    </FlowingProvider>
  );
}

const meta = { title: 'Organisms/Family browser', component: Sample } satisfies Meta<typeof Sample>;
export default meta;
type Story = StoryObj<typeof meta>;
const open: Story['play'] = async ({ canvas, userEvent }) => {
  const select = canvas.getByRole('combobox');
  await userEvent.selectOptions(select, 'family-3');
  await expect(canvas.getAllByRole('group')).toHaveLength(5);
};

export const Overview: Story = {};
export const FreshFruit: Story = {
  play: async (context) => {
    await open(context);
    const pear = context.canvas.getByRole('button', { name: 'Pear' });
    await context.userEvent.click(pear);
    await expect(pear).toHaveAttribute('aria-pressed', 'true');
  },
};
export const Compact: Story = {
  globals: { viewport: { value: 'phone' }, locale: 'ua' },
  play: open,
};
export const Review: Story = { args: { review: true }, globals: { locale: 'cs' }, play: open };
