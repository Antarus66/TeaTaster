import { AromaTree } from '@/shared/models/wheel/AromaTree';
import type { WheelEdition } from '@/shared/types/wheel';

// Public results use revision alone. Admin preview rows may omit edition fields.
export function isFlowing(edition?: Partial<WheelEdition>, revision?: number): boolean {
  if (!edition) return revision === 3;

  return (
    edition.key === 'minimal' &&
    edition.style === 'minimalist' &&
    edition.artwork_version === 2 &&
    (revision === undefined || revision === 3)
  );
}

function categories(parent: AromaTree) {
  return parent.children.map((node) => {
    if (!(node instanceof AromaTree)) throw Error('Missing Flowing hues category');

    return node;
  });
}

// Clockwise degrees measured from noon. Compact captions share equal space.
// Both projections use the wide midpoints regardless of the viewport.
export function flowingLayout(tree: AromaTree, compact: boolean) {
  const rows = categories(tree).map((family) => {
    const groups = categories(family);
    const weights = groups.map((group) => (compact ? 1 : Math.max(2.45, group.children.length)));
    return { family, groups, weights, total: weights.reduce((sum, n) => sum + n, 0) };
  });
  const padding = compact ? 1.3 : 1.05;
  const unit = (360 - 2 * padding * rows.length) / rows.reduce((sum, row) => sum + row.total, 0);
  const widths = rows.map((row) => row.total * unit + 2 * padding);
  // The third family (Floral in the standard publication) anchors the circle.
  const anchor = Math.min(2, rows.length - 1);
  let edge = -widths.slice(0, anchor).reduce((sum, width) => sum + width, 0) - widths[anchor] / 2;
  const families = rows.map(({ family, groups, weights }, index) => {
    const span = widths[index];
    const angle = edge + span / 2;
    let start = edge + padding;
    const parts = groups.map((group, i) => {
      const width = weights[i] * unit;
      const pitch = width / group.children.length;
      const leaves = group.leaves().map((node, j) => ({
        node,
        span: pitch,
        angle: start + (j + 0.5) * pitch,
      }));
      const part = { group, leaves, angle: start + width / 2, span: width };
      start += width;
      return part;
    });
    edge += span;
    return { family, index, angle, span, parts };
  });
  return compact
    ? { compact, well: 170, split: 390, rim: 390, families }
    : { compact, well: 127, split: 254, rim: 414, families };
}
