import { interpolateRgb } from 'd3';
import { wheelDesigns, type DesignId } from '@/design-system/wheels';
import shino from '@/design-system/wheels/designs/Shino/wheel/Shino/shino.json';
import { blue, cream, water } from '@/design-system/wheels/designs/RipplePools/profile/pigments';
import { citrusInk } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/print/ink';
import { deep, whiteGlaze } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import { tokens } from '@/design-system/tokens';
import type { FamilyDrawing } from '@/shared/models/wheel';
import type { ProfileState } from '@/shared/types/profile';
import { adjacentPairs, type AdjacentPair, type Geometry } from '@/shared/models/profile';

const { paper, ink, muted, star, green } = tokens.color;
type Ink = Readonly<{ edge: string; body: string; light: string }>;
type Artwork = (typeof wheelDesigns)[DesignId]['artwork'] | 'flowing';

function palette(art: Artwork, color: string): Ink {
  switch (art) {
    case 'shino':
      return {
        edge: shino.iron,
        body: interpolateRgb(color, shino.iron)(0.32),
        light: shino.paper,
      };
    case 'lotus':
      return { edge: interpolateRgb(color, muted)(0.68), body: color, light: paper };
    case 'ink':
      return { edge: interpolateRgb(color, ink)(0.36), body: color, light: paper };
    case 'ripple':
      return { edge: blue, body: interpolateRgb(water[2], color)(0.24), light: cream };
    case 'mountain':
      return { edge: star, body: color, light: paper };
    case 'citrus':
      return { edge: deep(color), body: color, light: citrusInk.paper };
    case 'flowing':
      return { edge: deep(color), body: color, light: whiteGlaze };
    case 'cloudy-mountains':
    case 'classic':
      return { edge: green, body: color, light: paper };
    case 'minimalist':
      return { edge: ink, body: color, light: paper };
  }
}

export type AromaTrace = Readonly<{ pairs: readonly AdjacentPair[]; ink: Ink }>;

type TraceInput = Pick<ProfileState, 'view' | 'selection'> & {
  tracking: boolean;
  model: Geometry;
  labels: ReadonlyMap<string, { color: string }>;
  style: DesignId;
  face?: FamilyDrawing;
  pairs?: readonly AdjacentPair[];
};

export function aromaTrace({
  tracking,
  view,
  selection,
  model,
  labels,
  style,
  face,
  pairs,
}: TraceInput): AromaTrace | undefined {
  // A cell has an aroma ID too, but inspects just one infusion.
  if (!tracking || view !== 'tower' || selection.kind !== 'aroma') return;

  const { id } = selection;
  const color = labels.get(id)?.color;

  if (!color) return;

  const matches = pairs
    ? pairs.filter(({ from }) => from.id === id)
    : adjacentPairs(model.planes.flatMap(({ points }) => points.filter((p) => p.id === id)));

  if (!matches.length) return;

  return {
    pairs: matches,
    ink: palette(face === 'flowing' ? face : wheelDesigns[style].artwork, color),
  };
}
