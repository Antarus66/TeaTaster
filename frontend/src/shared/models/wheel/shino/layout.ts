import { AromaTree } from '@/shared/models/wheel/AromaTree';

// The selected print keeps Floral at 12 o'clock. Wide wheels reserve space
// for every note. Compact wheels give all subgroups equal room.
export function shinoBands(tree: AromaTree, compact: boolean) {
  const margin = compact ? 2 : 1.6;
  const families = tree.children.filter((node): node is AromaTree => node instanceof AromaTree);
  const rows = families.map((family) => {
    const groups = family.children.filter((node): node is AromaTree => node instanceof AromaTree);
    const entries = (groups.length ? groups : [family]).map((group) => {
      const notes = group.leaves();
      return { group, notes, units: compact ? 1 : Math.max(notes.length, 2.45) };
    });
    return { family, entries, total: entries.reduce((sum, g) => sum + g.units, 0) };
  });
  const step =
    (360 - margin * rows.length) /
    Math.max(
      1,
      rows.reduce((sum, row) => sum + row.total, 0),
    );
  const spans = rows.map(({ total }) => step * total + margin);
  let edge = -(spans[0] ?? 0) - (spans[1] ?? 0) - (spans[2] ?? 0) / 2;
  return rows.map(({ family, entries, total }, index) => {
    const span = spans[index];
    const angle = edge + span / 2;
    let cursor = edge + margin / 2;
    const groups = entries.map(({ group, units, notes }) => {
      const width = ((span - margin) * units) / total;
      const center = cursor + width / 2;
      cursor += width;
      const pitch = width / notes.length;
      const leaves = notes.map((node, i) => ({
        node,
        angle: center + (i - (notes.length - 1) / 2) * pitch,
        span: pitch,
      }));
      return { group, width, center, leaves };
    });
    edge += span;
    return { family, angle, span, groups };
  });
}
export type ShinoBand = ReturnType<typeof shinoBands>[number];

export function shinoAngles(tree: AromaTree) {
  const angles = new Map<string, number>();

  for (const { groups } of shinoBands(tree, false)) {
    for (const { leaves } of groups) {
      for (const leaf of leaves) angles.set(leaf.node.id, (leaf.angle * Math.PI) / 180);
    }
  }

  return angles;
}

// Split long rim captions into at most two arcs, keeping conjunctions
// with the following noun.
export function rimLines(title: string, tight: boolean) {
  if (!tight || !title.includes(' ')) return [title];

  const words = title.split(' ');
  const conjunction = words.findIndex((word) => ['&', 'й', 'і', 'a'].includes(word));
  const split = conjunction > 0 ? conjunction : Math.ceil(words.length / 2);
  return [words.slice(0, split).join(' '), words.slice(split).join(' ')];
}
