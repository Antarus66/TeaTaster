import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LiveFixture, liveDraft } from './LiveFixture';
import { AromaTree } from '../models/aroma/AromaTree';
import type { Draft } from '../models/drafts';
const leaves = new AromaTree(liveDraft.wheel.root).leaves();
function crowded(counts: number[]) {
  const picks: Draft['picks'] = {};
  counts.forEach((count, index) => {
    for (let i = 0; i < count; i++) {
      const leaf = leaves[(index * 3 + i) % leaves.length];
      (picks[leaf.id] ??= []).push(index + 1);
    }
  });
  return picks;
}
const meta = {
  title: 'Pages/Selections',
  component: LiveFixture,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/new-degustation' } } },
} satisfies Meta<typeof LiveFixture>;
export default meta;
type Story = StoryObj<typeof meta>;

export const RepeatedChoice: Story = {
  args: { draft: { ...liveDraft, picks: { lemon: [1, 2], rose: [1] } } },
};
export const MixedStrengths: Story = {
  args: { draft: { ...liveDraft, intensities: { 1: { lemon: 4 }, 2: { lemon: 2, jasmine: 5 } } } },
};
export const SessionStrength: Story = {
  args: {
    draft: { ...liveDraft, tracking: false, intensities: { 0: { lemon: 3 }, 1: { lemon: 5 } } },
  },
};
export const Unnumbered: Story = {
  args: { draft: { ...liveDraft, tracking: false, picks: { lemon: [] } } },
};
export const Workspace: Story = {
  args: { draft: { ...liveDraft, tea: undefined } },
  play: async ({ canvas }) => {
    (await canvas.findByRole('button', { name: /Save tasting|Зберегти дегустацію/ })).click();
    await canvas.findByRole('alert');
  },
};
export const Empty: Story = {
  args: { draft: { ...liveDraft, current: 1, picks: {}, tea: undefined, rating: undefined } },
};
export const Untracked: Story = {
  args: { draft: { ...liveDraft, tracking: false } },
};
export const Crowded: Story = {
  args: { draft: { ...liveDraft, current: 3, picks: crowded([4, 6, 8, 6, 4, 3]) } },
};
export const Overflow: Story = {
  args: { draft: { ...liveDraft, current: 20, picks: crowded(Array(20).fill(10)) } },
};
