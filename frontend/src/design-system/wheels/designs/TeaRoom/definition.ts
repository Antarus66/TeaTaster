import type { Design } from '@/design-system/wheels/types';

export const teaRoom = {
  name: 'Tea Room',
  style: 'classic',
  key: 'room',
  stock: 'TeaRoom',
  revision: 2,
  artwork_version: 1,
  premium: false,
  views: ['wheel', 'profile', 'tower'],
  preview: 'room',
  artwork: 'classic',
  camera: 'standard',
  geometry: 'standard',
  pigment: 'published',
  radius: 1060,
} as const satisfies Design;
