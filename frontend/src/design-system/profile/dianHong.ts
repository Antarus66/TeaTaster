import type { Group } from '@/shared/types/tasting';
import sample from '@/design-system/profile/dian-hong.json';

export const dianHong = {
  ...sample,
  groups: sample.groups.map((group): Group => ({
    ...group,
    intensities: Object.fromEntries(
      Object.entries(group.intensities).flatMap(([id, value]) =>
        value === 1 || value === 2 || value === 3 || value === 4 || value === 5
          ? [[id, value] as const]
          : [],
      ),
    ),
  })),
};
