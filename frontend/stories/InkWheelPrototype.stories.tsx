// Disposable Storybook study, revision 1. Which wheel belongs between the hanging scrolls?
import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Workspace } from '@stories/InkWheelPrototype/Workspace';

const meta = {
  title: 'Pages/Prototypes/Ink wheel',
  component: Workspace,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/new-degustation' } } },
} satisfies Meta<typeof Workspace>;

export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Plum circle', args: { study: 'circle' } };
export const B: Story = { name: 'B · Ink chart', args: { study: 'chart' } };
export const C: Story = { name: 'C · Tea fan', args: { study: 'fan' } };
