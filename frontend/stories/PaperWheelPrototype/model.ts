// The local snapshot is the approved J vocabulary, including the edited Fresh fruit family.
// Keep its seed identities and translations independent of disposable study dependencies.
import vocabulary from '@stories/PaperWheelPrototype/vocabulary.json';

export const { families } = vocabulary;
export type Family = (typeof families)[number];
export type Group = Family['groups'][number];
export type Aroma = Group['aromas'][number];
export type Plate = 'leaf' | 'silk' | 'pointer' | 'lens';
export type Dial = {
  plate: Plate;
  compact: boolean;
  lang: number;
  selected?: Family;
  group?: Group;
  picks: string[];
  inspect: (family?: Family, group?: Group) => void;
  toggle: (seed: string) => void;
};
export const aromas = families.flatMap((family) =>
  family.groups.flatMap((group) => group.aromas.map((aroma) => ({ aroma, group, family }))),
);
export const samples = [
  ['Jasmine', 'Bamboo leaf'],
  ['Orchid', 'Peach', 'Light honey'],
].map((names) =>
  names.map((name) => aromas.find((row) => row.aroma.label[0] === name)!.aroma.seed),
);

export const rad = Math.PI / 180;
export const rotate = (angle: number) => 'rotate(' + angle + ')';
export const sequence = (n: number) => Array.from({ length: n }, (_, i) => i);
export function bandPlan(plate: Plate, compact: boolean) {
  const full = (plate === 'silk' || plate === 'leaf') && !compact;
  const uniform = plate === 'lens' || (plate === 'pointer' && compact);
  const margin = full ? 1.6 : 2;
  const units = families.map((family) =>
    family.groups.map((group) => (full ? Math.max(group.aromas.length, 2.45) : 1)),
  );
  const totals = units.map((row) => row.reduce((a, b) => a + b, 0));
  const step = (360 - margin * families.length) / totals.reduce((a, b) => a + b, 0);
  const spans = totals.map((total) => (uniform ? 22.5 : total * step + margin));
  // Floral stays north, even as the arm rotates to the current subgroup.
  let edge = -spans[0] - spans[1] - spans[2] / 2;
  return families.map((family, index) => {
    const span = spans[index];
    const angle = edge + span / 2;
    let cursor = edge + margin / 2;
    const groups = family.groups.map((group, i) => {
      const width = ((span - margin) * units[index][i]) / totals[index];
      const center = cursor + width / 2;
      cursor += width;
      return { group, width, center };
    });
    edge += span;
    return { family, index, angle, span, groups };
  });
}
export type Band = ReturnType<typeof bandPlan>[number];
