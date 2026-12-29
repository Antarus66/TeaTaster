import { album } from '@stories/history/album';

const [first, ...others] = album.results;
const tree = first.profile.tree;

if (!tree) throw Error('Missing sample wheel');

const choices = tree
  .leaves()
  .slice(0, 40)
  .map((leaf) => ({ ...leaf.raw, color: leaf.getColor() }));
export const tiles = [
  {
    ...first,
    choices,
    profile: {
      ...first.profile,
      groups: [{ number: 1, fields: [], picks: choices.map((c) => c.id) }],
    },
  },
  ...others,
];
