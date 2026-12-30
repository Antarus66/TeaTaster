import type { DesignId } from '@/design-system/wheels';

export const lineups = {
  a: { name: 'Citrus center', wheels: ['shino', 'citrus', 'ripple'] },
  b: { name: 'Shino center', wheels: ['citrus', 'shino', 'ripple'] },
  c: { name: 'Lotus center', wheels: ['citrus', 'lotus', 'cloudy-mountains'] },
} as const satisfies Record<string, { name: string; wheels: [DesignId, DesignId, DesignId] }>;

export type Lineup = keyof typeof lineups;
export type FeaturedWheel = (typeof lineups)[Lineup]['wheels'][number];
