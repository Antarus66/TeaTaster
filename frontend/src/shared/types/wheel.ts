import type { WheelLabels } from '@/shared/i18n/format';

export type RawAroma = WheelLabels & {
  id: string;
  family_key?: string;
  ring?: 'taste' | 'character';
  color: string;
  kind: 'leaf' | 'category';
  children?: RawAroma[];
};

export type RawAromaTree = { children: RawAroma[]; color: string };

export type WheelEdition = Readonly<{
  key: string;
  name: string;
  style: string;
  artwork_version: number;
  composition?: 'TeaWheel' | 'TeaRoom';
  premium?: boolean;
}>;

export type WheelOption = WheelEdition & { readonly id: number };

export const previewKeys = ['brush', 'ripple', 'folds'] as const;
export type WheelPreviewKey = (typeof previewKeys)[number];

export type Wheel = {
  id: number;
  published: string;
  revision: number;
  root: RawAromaTree;
  edition?: WheelEdition;
  alternatives?: WheelOption[];
  previews?: WheelPreviewKey[];
  premium_order?: string[];
};
