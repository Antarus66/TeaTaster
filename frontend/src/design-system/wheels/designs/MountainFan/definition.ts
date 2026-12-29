import type { Design } from '@/design-system/wheels/types';

export const mountainFan = {
  name: 'Mountain fan',
  style: 'folds',
  key: 'mountain-fan',
  stock: 'TeaWheel',
  revision: 9,
  artwork_version: 1,
  premium: true,
  both: true,
  views: ['wheel', 'profile', 'tower'],
  preview: 'folds',
  artwork: 'mountain',
  camera: 'standard',
  geometry: 'standard',
  pigment: 'published',
  radius: 500,
} as const satisfies Design;
