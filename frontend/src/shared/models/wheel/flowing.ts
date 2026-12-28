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

export const citrusRevision = 5;

export function isCitrus(edition?: Partial<WheelEdition>, revision?: number): boolean {
  if (!edition) return revision === citrusRevision;

  return (
    edition.key === 'citrus' &&
    edition.style === 'citrus' &&
    edition.artwork_version === 1 &&
    (revision === undefined || revision === citrusRevision)
  );
}

export function identifiesCitrus(edition: Partial<WheelEdition> | undefined): boolean {
  return edition?.key === 'citrus' || edition?.style === 'citrus';
}

export function hasFamilyBrowser(edition?: Partial<WheelEdition>, revision?: number): boolean {
  return isFlowing(edition, revision) || isCitrus(edition, revision);
}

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
    ? { compact, well: 187, split: 408, rim: 484, families }
    : { compact, well: 131, split: 254, rim: 312, families };
}

export function flowingLayout(tree: AromaTree, compact: boolean) {
  const families = layoutBands(tree, compact, compact ? 1.3 : 1.05);
  return compact
    ? { compact, well: 170, split: 390, rim: 390, families }
    : { compact, well: 127, split: 254, rim: 414, families };
}
