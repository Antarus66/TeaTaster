import type { View } from '@/shared/types/profile';
import type { WheelPreviewKey } from '@/shared/types/wheel';

export type DesignId =
  'citrus' | 'cloudy-mountains' | 'minimalist' | 'shino' | 'classic' | 'lotus' | WheelPreviewKey;
export type Design = Readonly<{
  name: string;
  style: DesignId;
  key: string;
  stock: 'TeaRoom' | 'TeaWheel';
  premium: boolean;
  both?: boolean;
  revision: number;
  artwork_version: number;
  views: readonly View[];
  preview: Exclude<DesignId, 'classic' | 'minimalist'> | 'room' | 'minimal';
  artwork: Exclude<DesignId, 'brush' | 'folds'> | 'ink' | 'mountain';
  camera: 'mist' | 'citrus' | 'glazed' | 'standard';
  pigment: 'citrus' | 'published';
  geometry: 'shino' | 'standard';
  radius: number;
  projectionRadius?: number;
}>;
