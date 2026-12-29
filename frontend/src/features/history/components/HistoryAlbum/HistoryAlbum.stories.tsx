import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { HistoryAlbum } from '@/features/history/components/HistoryAlbum/HistoryAlbum';
import { tiles } from '@stories/history/tiles';
import { album } from '@stories/history/album';

const [first, second] = album.results;
const [one, , three] = first.profile.groups;
const groups = [one, { number: 2, picks: [], fields: [] }, { ...three, number: 4 }];
const chosen = new Set(groups.flatMap((group) => group.picks));
const sparse = {
  ...first,
  profile: { ...first.profile, groups },
  choices: first.choices.filter((chip) => chosen.has(chip.id)),
};
const choices =
  first.profile.tree
    ?.leaves()
    .slice(0, 32)
    .map((leaf) => ({
      ...leaf.raw,
      color: leaf.getColor(),
    })) ?? [];
const crowded = {
  ...first,
  choices,
  profile: {
    ...first.profile,
    groups: [{ number: 1, fields: [], picks: choices.map((choice) => choice.id) }],
  },
};
const meta = {
  title: 'Organisms/History album',
  component: HistoryAlbum,
  args: { results: [sparse, second] },
  decorators: [
    (Story) => (
      <main style={{ maxWidth: 880, marginInline: 'auto' }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof HistoryAlbum>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sparse: Story = {
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getAllByRole('article')[0];
    const link = within(card).getByRole('link');
    await expect(link).toHaveAttribute('href', '/tastings/1');
    await expect(card.querySelector('[data-revision]')).toBeInTheDocument();
    await expect(within(card).queryByRole('button')).toBeNull();
  },
  globals: { locale: 'en' },
};
export const LongNames: Story = {
  globals: { locale: 'ua', viewport: { value: 'phone' } },
  args: {
    results: [
      {
        ...first,
        tea: {
          ...first.tea,
          name: 'Весняний туман над високогірним чайним садом',
          producer: 'Чайний сад на північному схилі гори',
        },
      },
      second,
    ],
  },
};

export const ManyAromas: Story = {
  args: { results: [crowded, second] },
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getAllByRole('article')[0];
    const chips = card.querySelectorAll('.pill');
    await expect(chips).toHaveLength(32);
    const square = card.querySelector('[data-revision]')?.getBoundingClientRect();

    if (!square) throw Error('Missing saved wheel');

    const below = Array.from(chips).some((chip) => {
      const rect = chip.getBoundingClientRect();
      return rect.top >= square.bottom && rect.right > square.left;
    });
    await expect(below).toBe(true);
  },
};

export const SquareMasonry: Story = {
  args: { results: tiles },
  play: async ({ canvasElement }) => {
    const cards = within(canvasElement).getAllByRole('article');
    const [first, second, third] = cards.map((card) => card.getBoundingClientRect());
    await expect(cards[0].querySelectorAll('.pill')).toHaveLength(40);

    if (first.left === second.left) {
      await expect(second.top).toBeCloseTo(first.bottom + 16, 0);
    } else {
      await expect(third.left).toBe(second.left);
      await expect(third.top).toBeCloseTo(second.bottom + 16, 0);
    }
  },
};
