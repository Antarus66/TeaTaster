import type { Design } from '@/design-system/wheels/types';

export const ripplePools = {
  name: 'Ripple pools',
  style: 'ripple',
  key: 'ripple-pools',
  stock: 'TeaWheel',
  revision: 8,
  artwork_version: 1,
  premium: true,
  both: true,
  views: ['wheel', 'profile', 'tower'],
  preview: 'ripple',
  artwork: 'ripple',
  camera: 'standard',
  geometry: 'standard',
  pigment: 'published',
  radius: 500,
} as const satisfies Design;
