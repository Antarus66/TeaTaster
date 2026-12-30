import { shinoAngles } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';
import { shinoTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

const groups = [
  ['mown-grass', 'jasmine', 'bergamot', 'light-honey', 'almond', 'sandal', 'moss'],
  [
    'mown-grass',
    'sample-2-8',
    'sample-3-9',
    'light-honey',
    'almond',
    'sandal',
    'sample-12-1',
    'coffee',
  ],
  ['jasmine', 'sample-3-9', 'light-honey', 'almond', 'malt', 'sandal', 'moss'],
  [
    'sample-2-8',
    'sample-3-9',
    'light-honey',
    'almond',
    'cinnamon',
    'sandal',
    'sample-12-1',
    'coffee',
  ],
  ['mown-grass', 'jasmine', 'date', 'light-honey', 'malt', 'sandal', 'moss'],
  ['jasmine', 'date', 'almond', 'malt', 'sandal', 'coffee'],
].map((picks, i) => {
  const intensities: Record<string, Intensity> = {};
  const levels = [4, 3, 5, 4, 3, 5, 4] as const;
  picks.forEach((id, j) => {
    intensities[id] = levels[(j + i) % levels.length];
  });
  return { number: i + 1, picks, intensities, fields: [] };
});
export const shinoData = { tree: shinoTree, groups, tracking: true };

// Resolve the approved directional examples against the published Shino bearings.
const leaves = [...shinoAngles(shinoData.tree)];
function closest(degrees: number) {
  const theta = (degrees * Math.PI) / 180;
  return leaves.reduce((a, b) => (Math.cos(a[1] - theta) > Math.cos(b[1] - theta) ? a : b))[0];
}
function sample(rows: number[][]) {
  return {
    ...shinoData,
    groups: rows.map((row, i) => {
      const picks = row.map(closest);
      const levels = [4, 5, 3, 4, 5] as const;
      return {
        number: i + 1,
        picks,
        fields: [],
        intensities: Object.fromEntries(
          picks.map((id, j) => [id, levels[(i + j) % levels.length]]),
        ),
      };
    }),
  };
}
export const openCupSamples = {
  oneSide: sample([
    [38, 83, 132, 195, 265, 321],
    [53, 86, 118],
    [71, 98, 133],
    [42, 80, 113, 152],
    [50, 91, 135],
  ]),
  turning: sample([
    [22, 49, 85],
    [48, 78, 120],
    [83, 125, 155],
    [119, 160, 197],
    [165, 205, 238],
  ]),
  oneNote: sample([[85], [90], [100]]),
};
