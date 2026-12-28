import type { units } from '@/shared/constants/tasting';
import type { Tea } from '@/shared/types/tea';
import type { Wheel, WheelEdition } from '@/shared/types/wheel';

export type Intensity = 1 | 2 | 3 | 4 | 5;

export type Measurement = {
  key: string;
  label: string;
  value: string | number;
  unit: string;
};

export type Metrics = Partial<Record<keyof typeof units, string | number | null>>;

export type Metadata = {
  notes?: string;
  rating?: number | null;
  brewing?: Record<number, Metrics>;
};

export type Group = Metrics & {
  number?: number;
  picks: string[];
  intensities?: Record<string, Intensity>;
};

export type Summary = {
  id: number;
  tea: Tea;
  started_at: string;
  rating: number | null;
  tracking: boolean;
};

type ReviewWheel = { edition?: WheelEdition; root: unknown; revision?: number; published?: string };

export type Saved = Summary & {
  groups: Group[];
  notes?: string;
  wheel: ReviewWheel & Pick<Wheel, 'id' | 'published'>;
  saved_at: string;
};

export type Display = Omit<Saved, 'id' | 'saved_at' | 'tea' | 'wheel'> & {
  wheel: ReviewWheel;
  tea: Pick<Tea, 'name' | 'producer' | 'year' | 'type_name'>;
};
