import type { Draft } from '@/features/tasting/models/draft';
import type { Intensity } from '@/shared/types/tasting';
import { validateWheel } from '@/shared/models/wheel';

export function toggle(d: Draft, id: string, number = d.current): Draft {
  if (d.pending) return d;

  const picks = { ...d.picks };
  const old = picks[id] || [];

  if (!d.tracking) {
    if (picks[id]) {
      delete picks[id];
    } else {
      picks[id] = [];
    }
  } else if (old.includes(number)) {
    picks[id] = old.filter((n) => n !== number);

    if (!picks[id].length) delete picks[id];
  } else {
    picks[id] = [...old, number].sort((a, b) => a - b);
  }

  return withPicks(d, picks);
}

// Preserve session strengths while numbered assignments are hidden, and vice versa.
export function withPicks(d: Draft, picks: Draft['picks'], outer?: ReadonlySet<string>): Draft {
  if (!d.intensities) return { ...d, picks };

  const intensities: NonNullable<Draft['intensities']> = {};

  for (const [key, values] of Object.entries(d.intensities)) {
    const n = Number(key);

    for (const [id, value] of Object.entries(values)) {
      if (outer && !outer.has(id)) continue;

      if (picks[id] && (!n || picks[id].includes(n))) (intensities[n] ??= {})[id] = value;
    }
  }

  return { ...d, picks, intensities };
}

export function setIntensity(d: Draft, id: string, value?: Intensity): Draft {
  if (d.pending) return d;

  const n = d.tracking ? d.current : 0;

  if (value === d.intensities?.[n]?.[id]) return d;

  const outer = new Set<string>();
  validateWheel(d.wheel, true, outer);

  if (!outer.has(id)) return d;

  const selected = n ? d.picks[id]?.includes(n) : !!d.picks[id];
  const next = selected ? d : toggle(d, id);
  const intensities = { ...next.intensities };
  const group = { ...intensities[n] };

  if (value) {
    group[id] = value;
  } else {
    delete group[id];
  }

  if (Object.keys(group).length) {
    intensities[n] = group;
  } else {
    delete intensities[n];
  }

  return { ...next, intensities };
}
