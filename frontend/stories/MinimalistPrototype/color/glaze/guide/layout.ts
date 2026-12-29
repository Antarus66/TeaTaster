import { hsl } from 'd3';
import { families, type Family } from '@stories/IndependentWheelPrototype/data/edition';
import type { GroupPosition, Position } from '@stories/MinimalistPrototype/model';
import { botanical } from '@stories/MinimalistPrototype/color/preview/botanical';

const fruit = families.find((family) => family.name[0] === 'Fresh fruit');
const selection = new Set([
  'Bergamot',
  'Lemon',
  'Mandarin',
  'Apple',
  'Pear',
  'Apricot',
  'Cherry',
  'Peach',
  'Raspberry',
  'Strawberry',
  'Mango',
  'Pineapple',
]);

// Keep the original label identities for picks, intensity and parent lookup.
const shorter = fruit?.groups
  .map((group) => ({
    ...group,
    notes: group.notes.filter((note) => selection.has(note[0])),
  }))
  .filter((group) => group.notes.length);

export function familiarFruit(family: Family) {
  return family === fruit && shorter ? shorter : family.groups;
}

export type Section = GroupPosition & { tint: string };
export type Wedge = Position & { parts: Section[] };
export type Layout = {
  compact: boolean;
  well: number;
  split: number;
  rim: number;
  families: Wedge[];
};

function undertone(family: Family, index: number) {
  const color = hsl(botanical.pigment(family));
  // Glazes alternate slightly cool and warm within the same family.
  const shift = [-1, 0.9, -0.25, 1.3, -0.8, 0.45][index % 6];
  color.h += shift * 11;
  color.s = Math.min(0.66, color.s * 1.04);
  color.l += 0.024 + shift * 0.052;
  return color.formatHex();
}

function layout(reduced: boolean, compact: boolean): Layout {
  const rows = families.map((family) => {
    const groups = reduced ? familiarFruit(family) : family.groups;
    // Phones show one caption per subgroup. Desktop also needs room for each aroma.
    const weights = groups.map((group) => (compact ? 1 : Math.max(2.45, group.notes.length)));
    return { family, groups, weights, total: weights.reduce((sum, n) => sum + n, 0) };
  });
  const padding = compact ? 1.3 : 1.05;
  const unit = (360 - 2 * padding * rows.length) / rows.reduce((sum, row) => sum + row.total, 0);
  const widths = rows.map((row) => row.total * unit + 2 * padding);
  // Center Floral at twelve in both vocabularies, with a clear margin either side of the ink.
  let edge = -widths[0] - widths[1] - widths[2] / 2;
  const wedges = rows.map(({ family, groups, weights }, index) => {
    const span = widths[index];
    const angle = edge + span / 2;
    let start = edge + padding;
    const parts = groups.map((group, i) => {
      const width = weights[i] * unit;
      const pitch = width / group.notes.length;
      const leaves = group.notes.map((name, j) => ({
        name,
        group,
        span: pitch,
        angle: start + (j + 0.5) * pitch,
      }));
      const part = {
        group,
        leaves,
        angle: start + width / 2,
        span: width,
        tint: undertone(family, i),
      };
      start += width;
      return part;
    });
    edge += span;
    return { family, index, span, angle, parts };
  });
  return compact
    ? { compact, well: 170, split: 390, rim: 390, families: wedges }
    : { compact, well: 127, split: 254, rim: 414, families: wedges };
}

export function layouts(reduced: boolean) {
  return { desktop: layout(reduced, false), phone: layout(reduced, true) };
}
