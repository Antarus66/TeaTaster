import type { WheelLabels } from '@/shared/i18n/format';

export type RawAroma = WheelLabels & {
  id: string;
  ring?: 'taste' | 'character';
  color: string;
  kind: 'leaf' | 'category';
  children?: RawAroma[];
};

export type RawAromaTree = { children: RawAroma[]; color: string };
export type Wheel = { id: number; published: string; revision: number; root: RawAromaTree };
