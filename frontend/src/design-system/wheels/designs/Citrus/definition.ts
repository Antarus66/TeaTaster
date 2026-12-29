import type { Design } from '@/design-system/wheels/types';

export const citrus = {
  name: 'Citrus',
  style: 'citrus',
  key: 'citrus',
  stock: 'TeaWheel',
  revision: 5,
  artwork_version: 1,
  premium: false,
  views: ['wheel', 'profile', 'tower'],
  preview: 'citrus',
  artwork: 'citrus',
  camera: 'citrus',
  geometry: 'standard',
  pigment: 'citrus',
  radius: 494,
  projectionRadius: 484,
} as const satisfies Design;
