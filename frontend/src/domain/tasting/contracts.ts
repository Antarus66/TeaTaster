import { empty, fields, type Details, type Tea } from '@/domain/tea';
import type { Wheel } from '@/domain/wheel';

export const maxInfusions = 20;

export function isInfusionNumber(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= maxInfusions;
}

export type Intensity = 1 | 2 | 3 | 4 | 5;

export type Measurement = {
  key: string;
  label: string;
  value: string | number;
  unit: string;
};

export type Draft = Metadata & {
  editedAt?: number;
  pending?: ReturnType<typeof submission>;
  tea?: number;
  inline?: Details;
  id: string;
  owner: string;
  started: string;
  wheel: Wheel;
  picks: Record<string, number[]>;
  // Schema 3. Zero identifies the untracked session. Strengths themselves are 1–5.
  intensities?: Record<number, Record<string, Intensity>>;
  tracking: boolean;
  current: number;
  revision: number;
};

export const units = {
  temperature: 'ui.temperature',
  volume: 'ui.volume',
  weight: 'ui.weight',
  seconds: 'ui.seconds',
};

export type Metrics = Partial<Record<keyof typeof units, string | number | null>>;

export type Metadata = {
  notes?: string;
  rating?: number | null;
  brewing?: Record<number, Metrics>;
};

export function numbers(d: Draft) {
  return d.tracking ? [...new Set(Object.values(d.picks).flat())].sort((a, b) => a - b) : [0];
}

export function parameters(value: Metadata, keys: number[]) {
  return {
    notes: value.notes || '',
    rating: value.rating || null,
    groups: keys.map((key) => ({
      ...(key ? { number: key } : {}),
      ...Object.fromEntries(
        Object.keys(units).map((name) => {
          const v = value.brewing?.[key]?.[name as keyof Metrics];
          return [name, v == null || v === '' ? null : Number(v)];
        }),
      ),
    })),
  };
}

export function submission(d: Draft) {
  if (d.tracking && Object.values(d.picks).some((nums) => !nums.length)) {
    throw Error('Missing assignments');
  }

  const data = parameters(d, numbers(d));

  return {
    ...data,
    draft_id: d.id,
    started_at: d.started,
    wheel: d.wheel.id,
    tracking: d.tracking,
    ...(d.tea ? { tea: d.tea } : { inline: fields(d.inline || empty) }),
    groups: data.groups.map((g) => {
      const picks = Object.keys(d.picks).filter(
        (id) => !g.number || d.picks[id].includes(g.number),
      );
      const values = d.intensities?.[g.number ?? 0];
      const strengths = picks.flatMap((id) => (values?.[id] ? [[id, values[id]] as const] : []));

      return {
        ...g,
        picks,
        ...(strengths.length ? { intensities: Object.fromEntries(strengths) } : {}),
      };
    }),
  };
}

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

export type Saved = Summary & {
  groups: Group[];
  notes?: string;
  wheel: Wheel;
  saved_at: string;
};

export type Display = Omit<Saved, 'id' | 'saved_at' | 'tea' | 'wheel'> & {
  wheel: Omit<Wheel, 'id'>;
  tea: Pick<Tea, 'name' | 'producer' | 'year' | 'type_name'>;
};
