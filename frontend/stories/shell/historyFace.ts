import { historicalWheel } from '@stories/review/historicalWheel';
import { choices, occurrences } from '@stories/review/springMist';
import type { HistoryResponse } from '@/features/history/types/history.types';
import type { RawAroma } from '@/shared/types/wheel';

type Drawing = NonNullable<HistoryResponse['profile_faces'][number]['drawing']>;
const uuid = (n: number) => '5086bd2e-6454-414e-93d6-' + String(n + 1).padStart(12, '0');
export const aromas = choices.map((choice, i) => ({
  ...choice,
  id: uuid(i),
  color: choice.color === 'white' ? '#ffffff' : choice.color,
}));

function savedFace() {
  let index = choices.length;
  const { root, revision } = historicalWheel;
  const drawing: Drawing = { color: root.color, slots: [], bands: [] };
  function visit(node: RawAroma, depth: number) {
    const { children, kind, ...info } = node;
    const leaf = aromas[Number(node.id)];
    const id = leaf?.id ?? uuid(index++);

    if (kind === 'leaf') {
      drawing.slots.push(leaf ?? { ...info, id });
      return;
    }

    const band = { ...info, id, start: drawing.slots.length, end: 0, depth };
    drawing.bands.push(band);
    children?.forEach((child) => visit(child, depth + 1));
    band.end = drawing.slots.length;
  }
  root.children.forEach((node) => visit(node, 0));
  return { publication_id: 1, revision, drawing };
}
export const face = savedFace();

export function storedPicks(chips: { id: string }[]) {
  const selected = new Set(chips.map((chip) => chip.id));
  const groups = occurrences.map(({ number, picks }) => ({
    number,
    picks: picks.map((id) => uuid(Number(id))).filter((id) => selected.has(id)),
  }));
  return { publication_id: face.publication_id, groups };
}
