import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ProfilePreview } from '@/design-system/organisms/ProfilePreview/ProfilePreview';
import { infusions } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import type { ProfileData } from '@/shared/types/profile';
import { editionSample } from '@stories/tasting/wheelCatalog';

const classic = editionSample('classic');
const { tree } = classic;
const lotus = editionSample('lotus');
const mountain = editionSample('cloudy-mountains');
const first = { tree, groups: [infusions[0], infusions[2]], tracking: true };
const second = { tree, groups: [{ picks: ['lemon'], fields: [] }], tracking: false };
const examples: Record<string, ProfileData[]> = {
  tracked: [first],
  lotus: [{ ...first, tree: lotus.tree }],
  mist: [{ ...first, tree: mountain.tree }],
  untracked: [second],
  sameFace: [first, second],
  empty: [{ tree, groups: [{ number: 2, picks: ['taste-sweet'], fields: [] }], tracking: true }],
  unavailable: [{ ...first, tree: null }],
  long: [
    {
      tree,
      tracking: true,
      groups: Array.from({ length: 20 }, (_, i) => ({ ...infusions[i % 6], number: i + 1 })),
    },
  ],
};

function Example({ sample }: { sample: keyof typeof examples }) {
  const { edition, revision } = sample === 'mist' ? mountain : sample === 'lotus' ? lotus : classic;
  const previews = examples[sample].map((data, index) => (
    <ProfilePreview
      key={index}
      data={data}
      edition={edition}
      revision={revision}
      title={index ? 'Golden Yunnan' : 'Spring Mist'}
    />
  ));
  return <div style={{ width: 225 }}>{previews}</div>;
}

const meta = {
  title: 'Organisms/Profile preview',
  component: Example,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Tracked: Story = { args: { sample: 'tracked' } };
export const SameFace: Story = { args: { sample: 'sameFace' } };
export const Untracked: Story = { args: { sample: 'untracked' } };
export const Empty: Story = { args: { sample: 'empty' } };
export const Unavailable: Story = { args: { sample: 'unavailable' } };
export const TwentyGroups: Story = { args: { sample: 'long' } };
export const SeaOfMist: Story = { args: { sample: 'mist' } };
export const VeinedPaper: Story = { args: { sample: 'lotus' } };
