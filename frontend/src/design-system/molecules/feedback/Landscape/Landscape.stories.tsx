import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Landscape } from '@/design-system';

const meta = {
  title: 'Atoms/Landscape',
  component: Landscape,
  args: { scene: 'plum' },
  argTypes: { scene: { control: 'select' } },
  decorators: [
    (Story) => (
      <div style={{ width: '100%', maxWidth: 640 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Landscape>;

export default meta;
export const Standalone: StoryObj<typeof meta> = {};
export const Feathered: StoryObj<typeof meta> = {
  args: { scene: 'terraces', feathered: true },
};
