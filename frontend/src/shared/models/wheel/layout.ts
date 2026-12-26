import { Aroma, type AromaTree } from '@/shared/models/wheel/AromaTree';

export type Span = { node: AromaTree; start: number; end: number; depth: number };

export function layout(tree: AromaTree) {
  const outer: Aroma[] = [];
  const taste: Aroma[] = [];
  const character: Aroma[] = [];
  const spans: Span[] = [];

  function visit(node: Aroma | AromaTree, depth: number) {
    if (node instanceof Aroma) {
      outer.push(node);
      return;
    }

    if (node.ring) {
      (node.ring === 'taste' ? taste : character).push(...node.leaves());
      return;
    }

    const start = outer.length;
    node.children.forEach((child) => visit(child, depth + 1));

    if (outer.length > start) spans.push({ node, start, end: outer.length, depth });
  }

  tree.children.forEach((child) => visit(child, 0));
  const step = 360 / Math.max(1, outer.length);

  return {
    outer,
    taste,
    character,
    step,
    spans: spans.map((s) => ({ ...s, start: s.start * step, end: s.end * step })),
    levels: Math.max(1, ...spans.map((s) => s.depth)),
  };
}
