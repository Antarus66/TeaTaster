import { Aroma, AromaTree, compactWheel, type FamilyDrawing } from '@/shared/models/wheel';
import { artwork, isPremium, type TastingStyle } from '@/design-system/profile/styles/catalog';

export type CategoryDestination = 'none' | 'center' | 'list' | 'fan' | 'dialog';

type Surface = {
  aromaTree?: AromaTree;
  face?: FamilyDrawing;
  locked?: boolean;
  miniature?: boolean;
  projection?: boolean;
};

// A band must own a complete, contiguous set of outer leaves. Mixed or nested
// rows and the historical inner rings still need the original illustration.
function groupedOuterTree(tree: AromaTree) {
  const ids = new Set<string>();
  function distinct(node: Aroma | AromaTree) {
    if (!node.id || ids.has(node.id)) return false;

    ids.add(node.id);
    return true;
  }

  function branch(node: Aroma | AromaTree): node is AromaTree {
    return node instanceof AromaTree && !node.ring && node.children.length > 0 && distinct(node);
  }

  return (
    tree.children.length > 0 &&
    tree.children.every(
      (family) =>
        branch(family) &&
        family.children.every(
          (group) =>
            branch(group) &&
            group.children.every(
              (leaf) => leaf instanceof Aroma && !leaf.raw.ring && distinct(leaf),
            ),
        ),
    )
  );
}

export function wheelPresentation(style: TastingStyle, width: number, surface: Surface = {}) {
  const face = isPremium(style) ? undefined : surface.face;
  const motif = face === 'flowing' ? 'minimalist' : (face ?? artwork[style]);
  const drawing = face ?? (motif === 'cloudy-mountains' || motif === 'citrus' ? motif : undefined);
  const interactive = width > 0 && !surface.locked && !surface.miniature && !surface.projection;
  const inkBands =
    interactive && motif === 'ink' && !!surface.aromaTree && groupedOuterTree(surface.aromaTree);
  const compact =
    !surface.projection &&
    (drawing
      ? compactWheel(drawing, width) || (drawing === 'cloudy-mountains' && !!surface.miniature)
      : (motif === 'shino' || inkBands) && width <= 620);
  let destination: CategoryDestination = 'none';

  if (interactive) {
    if (compact) destination = inkBands ? 'dialog' : 'list';
    else if (drawing === 'flowing') destination = 'center';
    else if (motif === 'mountain') destination = 'fan';
  }

  return { motif, drawing, compact, destination, inkBands };
}
