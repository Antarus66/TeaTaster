import type { Design } from '@/design-system/wheels/types';

export const shino = {
  name: 'Shino',
  style: 'shino',
  key: 'shino',
  stock: 'TeaWheel',
  revision: 14,
  artwork_version: 1,
  premium: false,
  views: ['wheel', 'profile', 'tower'],
  preview: 'shino',
  artwork: 'shino',
  camera: 'standard',
  geometry: 'shino',
  pigment: 'published',
  radius: 494,
} as const satisfies Design;
