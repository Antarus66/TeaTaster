// Disposable Explore comparison, revision 1. No draft, catalog or session writes.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Study } from '@stories/AromaAtlasPrototype/Study';

const meta = {
  title: 'Pages/Prototypes/Aroma atlas',
  component: Study,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof Study>;
export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Lotus folio', args: { plate: 'A' } };
export const B: Story = { name: 'B · Star atlas', args: { plate: 'B' } };
export const C: Story = { name: 'C · Bamboo slips', args: { plate: 'C' } };
export const D: Story = { name: 'D · Mountain fan', args: { plate: 'D' } };
export const E: Story = { name: 'E · Porcelain garden', args: { plate: 'E' } };
export const F: Story = { name: 'F · Ink currents', args: { plate: 'F' } };
