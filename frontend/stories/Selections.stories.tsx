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
const meta = { title: 'Pages/Selections', parameters: { layout: 'fullscreen' } } satisfies Meta;
export const RepeatedChoice: StoryObj<typeof meta> = {
  render: () => <LiveFixture draft={{ ...liveDraft, picks: { lemon: [1, 2], rose: [1] } }} />,
};
export const Unnumbered: StoryObj<typeof meta> = {
  render: () => <LiveFixture draft={{ ...liveDraft, tracking: false, picks: { lemon: [] } }} />,
};
export const Workspace = {
  render: () => <LiveFixture draft={{ ...liveDraft, tea: undefined }} />,
  play: async ({ canvas }: { canvas: typeof import('storybook/test').screen }) => {
    (await canvas.findByRole('button', { name: 'Save tasting' })).click();
    await canvas.findByRole('alert');
  },
};
export const Empty = () => (
  <LiveFixture draft={{ ...liveDraft, current: 1, picks: {}, tea: undefined, rating: undefined }} />
);
export const Crowded = () => (
  <LiveFixture draft={{ ...liveDraft, current: 3, picks: crowded([4, 6, 8, 6, 4, 3]) }} />
);
export const Overflow = () => (
  <LiveFixture draft={{ ...liveDraft, current: 20, picks: crowded(Array(20).fill(10)) }} />
);
export default meta;
