import { AromaTree, type Aroma, type layout } from '@/shared/models/wheel';
import type { Ring } from '@/design-system/organisms/AromaCircle/geometry';

export type Family = {
  node: AromaTree | Aroma;
  leaves: Aroma[];
  rows: (Aroma | AromaTree)[];
  ring: Ring;
  angle: number;
  spread: number;
  motif: number;
  color: string;
};
export type Plate = {
  families: Family[];
  inner: Family[];
  selected: string[];
  onPick?: (a: Aroma) => void;
  language: string;
};

const icons = new Map<string, number>([
  ['Berries', 4],
  ['Fruits', 3],
  ['Vegetables', 0],
  ['Nuts / seeds', 8],
  ['Spices', 6],
  ['Alcohol', 5],
  ['Flowers', 2],
  ['Plants', 1],
  ['Tree', 9],
  ['Air', 1],
  ['Sea', 11],
  ['Oxide', 10],
  ['Chemical', 5],
  ['Sweets', 7],
]);
// Only the published seed travels across installations, ordering and translations.
const groupedMotifs = new Map(
  [
    0, 1, 2, 3, 4, 7, 5, 8, 7, 6, 9, 1, 10, 11, 8, 9, 0, 1, 2, 3, 3, 4, 6, 7, 5, 7, 8, 8, 9, 9, 1,
    11,
  ].map((motif, index) => [`flowing-family-${index}`, motif]),
);

function motifFor(node: AromaTree | Aroma) {
  if ('family_key' in node.raw && node.raw.family_key) {
    return groupedMotifs.get(node.raw.family_key) ?? 0;
  }

  return icons.get(node.name) ?? 0;
}

function group(
  node: AromaTree | Aroma,
  ring: Ring,
  leaves: Aroma[],
  angle: number,
  spread: number,
): Family {
  const ids = new Set(leaves.map((leaf) => leaf.id));
  const rows: (AromaTree | Aroma)[] = [];
  function visit(n: Aroma | AromaTree) {
    if (n instanceof AromaTree) {
      if (n !== node && n.leaves().some((l) => ids.has(l.id))) rows.push(n);

      n.children.forEach(visit);
    } else if (ids.has(n.id)) {
      rows.push(n);
    }
  }
  visit(node);
  return {
    node,
    leaves,
    rows,
    ring,
    angle,
    spread,
    color: node.getColor(),
    motif: motifFor(node),
  };
}

// Preserve tree order even if a published version mixes categories and individual leaves.
export function families(tree: AromaTree, model: ReturnType<typeof layout>) {
  const top = model.spans.filter((s) => !s.depth);
  const owners = new Map<string, AromaTree>();

  for (const span of top) for (const leaf of span.node.leaves()) owners.set(leaf.id, span.node);

  const groups = new Map<AromaTree | Aroma, Aroma[]>();
  model.outer.forEach((leaf) => {
    const owner = owners.get(leaf.id) ?? leaf;
    const rows = groups.get(owner) ?? [];
    rows.push(leaf);
    groups.set(owner, rows);
  });
  const outer = Array.from(groups, ([node, leaves]) => {
    const start = model.outer.indexOf(leaves[0]);
    const spread = leaves.length * model.step;
    return group(node, 'outer', leaves, start * model.step + spread / 2, spread);
  });
  const inner: Family[] = [];
  function findInner(node: AromaTree) {
    if (node.ring) {
      const leaves = (node.ring === 'taste' ? model.taste : model.character).filter((leaf) =>
        node.leaves().includes(leaf),
      );

      if (leaves.length) inner.push(group(node, node.ring, leaves, 0, 0));
    } else {
      for (const child of node.children) if (child instanceof AromaTree) findInner(child);
    }
  }
  findInner(tree);
  return { families: outer, inner };
}
