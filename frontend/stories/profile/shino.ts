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
