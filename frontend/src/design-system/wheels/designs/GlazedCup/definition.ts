import type { Design } from '@/design-system/wheels/types';

export const glazedCup = {
  name: 'Glazed Cup',
  style: 'minimalist',
  key: 'minimal',
  stock: 'TeaWheel',
  revision: 3,
  artwork_version: 2,
  premium: true,
  views: ['wheel', 'profile', 'tower'],
  preview: 'minimal',
  artwork: 'minimalist',
  camera: 'glazed',
  geometry: 'standard',
  pigment: 'published',
  radius: 500,
} as const satisfies Design;
