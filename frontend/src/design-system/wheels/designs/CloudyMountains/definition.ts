import type { Design } from '@/design-system/wheels/types';

export const cloudyMountains = {
  name: 'Cloudy Mountains',
  style: 'cloudy-mountains',
  key: 'cloudy-mountains',
  stock: 'TeaWheel',
  revision: 4,
  artwork_version: 1,
  premium: false,
  views: ['wheel', 'profile', 'tower'],
  preview: 'cloudy-mountains',
  artwork: 'cloudy-mountains',
  camera: 'standard',
  geometry: 'standard',
  pigment: 'published',
  radius: 494,
} as const satisfies Design;
