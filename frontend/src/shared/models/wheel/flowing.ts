import { AromaTree } from '@/shared/models/wheel/AromaTree';
import type { FamilyDrawing } from '@/shared/models/wheel/publication/edition';

function categories(parent: AromaTree) {
  return parent.children.map((node) => {
    if (!(node instanceof AromaTree)) throw Error('Missing wheel category');

    return node;
  });
}

// Clockwise degrees measured from noon. Compact captions share equal space.
// Both projections use the wide midpoints regardless of the viewport.
function layoutBands(tree: AromaTree, compact: boolean, padding: number) {
  const rows = categories(tree).map((family) => {
    const groups = categories(family);
    const weights = groups.map((group) => (compact ? 1 : Math.max(2.45, group.children.length)));
    return { family, groups, weights, total: weights.reduce((sum, n) => sum + n, 0) };
  });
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
  return families;
}

export function citrusLayout(tree: AromaTree, compact: boolean) {
  const families = layoutBands(tree, compact, compact ? 1 : 0.8);
  return compact
    ? { drawing: 'citrus' as const, compact, well: 187, split: 408, rim: 484, families }
    : { drawing: 'citrus' as const, compact, well: 131, split: 254, rim: 312, families };
}

export function compactWheel(drawing: FamilyDrawing, width: number) {
  return width <= (drawing === 'flowing' ? 580 : 620);
}

export function flowingLayout(
  tree: AromaTree,
  compact: boolean,
  drawing: FamilyDrawing = 'flowing',
) {
  if (drawing === 'citrus') return citrusLayout(tree, compact);

  const mountains = drawing === 'cloudy-mountains';
  const padding = mountains ? (compact ? 1 : 0.8) : compact ? 1.3 : 1.05;
  const families = layoutBands(tree, compact, padding);

  if (mountains) {
    return compact
      ? { drawing, compact, well: 166, split: 408, rim: 408, families }
      : { drawing, compact, well: 126, split: 257, rim: 426, families };
  }

  return compact
    ? { drawing, compact, well: 170, split: 390, rim: 390, families }
    : { drawing, compact, well: 127, split: 254, rim: 414, families };
}
