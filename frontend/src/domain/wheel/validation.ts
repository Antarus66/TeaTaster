import type { RawAroma, Wheel } from '@/domain/wheel/RawAromaTree';

export function validateWheel(wheel: Omit<Wheel, 'id'>, requireId = false, outer?: Set<string>) {
  const leaves = new Set<string>();
  const ids = new Set<string>();

  function check(items: RawAroma[], eligible = true) {
    if (!Array.isArray(items)) throw Error('Missing tree');

    for (const n of items) {
      if (!n.id || ids.has(n.id) || !n.en || !n.ua) throw Error('Invalid wheel');

      ids.add(n.id);

      if (n.kind === 'category') {
        check(n.children!, eligible && !n.ring);
      } else if (n.kind === 'leaf') {
        leaves.add(n.id);

        if (eligible) outer?.add(n.id);
      } else {
        throw Error('Unknown node');
      }
    }
  }

  if ((requireId && !('id' in wheel && wheel.id)) || ![1, 2].includes(wheel.revision)) {
    throw Error('Unsupported wheel');
  }

  check(wheel.root.children);

  return leaves;
}
