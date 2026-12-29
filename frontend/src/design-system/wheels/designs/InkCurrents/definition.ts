import type { Design } from '@/design-system/wheels/types';

export const inkCurrents = {
  name: 'Ink currents',
  style: 'brush',
  key: 'ink-currents',
  stock: 'TeaWheel',
  revision: 7,
  artwork_version: 1,
  premium: true,
  both: true,
  views: ['wheel', 'profile', 'tower'],
  preview: 'brush',
  artwork: 'ink',
  camera: 'standard',
  geometry: 'standard',
  pigment: 'published',
  radius: 500,
} as const satisfies Design;
