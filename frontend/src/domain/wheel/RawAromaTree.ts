export type RawAroma = {
  id: string;
  ring?: 'taste' | 'character';
  en: string;
  ua: string;
  color: string;
  kind: 'leaf' | 'category';
  children?: RawAroma[];
};

export type RawAromaTree = { children: RawAroma[]; color: string };
export type Wheel = { id: number; published: string; revision: number; root: RawAromaTree };
