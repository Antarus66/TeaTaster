import type { Group, Intensity, Metadata } from '@/shared/types/tasting';
import type { Tea } from '@/shared/types/tea';

type OptionalTea = Omit<Tea, 'producer' | 'year'> & Partial<Pick<Tea, 'producer' | 'year'>>;

export function teaDetails(tea: OptionalTea): Tea {
  return { ...tea, producer: tea.producer ?? '', year: tea.year ?? null };
}

export function reviewMetadata(value: {
  rating?: number | null;
  notes?: string | null;
}): Pick<Metadata, 'notes'> & { rating: number | null } {
  return { rating: value.rating ?? null, ...(value.notes == null ? {} : { notes: value.notes }) };
}

function strength(value: number): Intensity {
  if (value === 1 || value === 2 || value === 3 || value === 4 || value === 5) return value;

  throw Error('Invalid intensity');
}

export function reviewGroup(
  group: Omit<Group, 'intensities'> & { intensities?: Record<string, number> },
): Group {
  const { picks, number, temperature, volume, weight, seconds, intensities } = group;
  const readings = { picks, number, temperature, volume, weight, seconds };

  if (!intensities) return readings;

  const pairs = Object.entries(intensities).map(([id, value]) => {
    if (!picks.includes(id)) throw Error('Unselected intensity');

    return [id, strength(value)] as const;
  });
  return { ...readings, intensities: Object.fromEntries(pairs) };
}
