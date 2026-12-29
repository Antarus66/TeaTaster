import { AromaTree } from '@/shared/models/wheel/AromaTree';
import { reviewRoot } from '@/shared/models/wheel/publication/validation';
import type { RawAroma, WheelEdition } from '@/shared/types/wheel';

type Slot = Pick<RawAroma, 'id' | 'en' | 'ua' | 'cs' | 'color'>;
type Band = Slot &
  Pick<RawAroma, 'ring' | 'family_key'> & {
    start: number;
    end: number;
    depth: number;
  };

export type FaceDrawing = Readonly<{
  color: string;
  slots: readonly Slot[];
  bands: readonly Band[];
}>;

// The bands describe half-open ranges in preorder. Read each slot once,
// including unpicked leaves which determine the angles of the saved picks.
function unpack({ slots, bands, color }: FaceDrawing) {
  let next = 0;

  function children(start: number, limit: number, depth: number): RawAroma[] {
    const nodes: RawAroma[] = [];
    let index = start;

    while (index < limit) {
      const band = bands[next];

      if (!band || index < band.start) {
        nodes.push({ ...slots[index++], kind: 'leaf' });
        continue;
      }

      if (band.start !== index || band.depth !== depth || band.end <= index || band.end > limit) {
        throw Error('Invalid profile band');
      }

      next++;
      const { start, end, depth: level, ...category } = band;
      nodes.push({ ...category, kind: 'category', children: children(start, end, level + 1) });
      index = end;
    }

    return nodes;
  }

  const root = { color, children: children(0, slots.length, 0) };

  if (next !== bands.length) throw Error('Unused profile band');

  return root;
}

export function profileTree(
  drawing: FaceDrawing,
  publication: { id: number; revision: number; edition?: WheelEdition },
) {
  return new AromaTree(reviewRoot({ ...publication, root: unpack(drawing) }, true));
}
