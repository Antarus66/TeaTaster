import { parameters } from '@/shared/models/tasting';
import type { Intensity, Metadata } from '@/shared/types/tasting';
import type { Details } from '@/shared/types/tea';
import type { Wheel } from '@/shared/types/wheel';

import type { SaveBody } from '@/features/tasting/types/resources';
import { empty, fields } from '@/features/tasting/models/inlineTea';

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

export function numbers(d: Draft) {
  return d.tracking ? [...new Set(Object.values(d.picks).flat())].sort((a, b) => a - b) : [0];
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
  } satisfies SaveBody;
}
