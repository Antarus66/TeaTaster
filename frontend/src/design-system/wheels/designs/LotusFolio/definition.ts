import type { Design } from '@/design-system/wheels/types';

export const lotusFolio = {
  name: 'Lotus folio',
  style: 'lotus',
  key: 'lotus',
  stock: 'TeaWheel',
  revision: 6,
  artwork_version: 2,
  premium: true,
  both: true,
  views: ['wheel', 'profile', 'tower'],
  preview: 'lotus',
  artwork: 'lotus',
  camera: 'standard',
  geometry: 'standard',
  pigment: 'published',
  radius: 500,
} as const satisfies Design;
