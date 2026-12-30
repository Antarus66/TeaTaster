import { Shino } from '@/design-system/wheels/designs/Shino/wheel/Shino/Shino';
import { Minimalist } from '@/design-system/wheels/designs/GlazedCup/Minimalist/Minimalist';
import { Citrus } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/Citrus';
import { Flowing } from '@/design-system/wheels/designs/GlazedCup/Flowing/Flowing';
import { Illustrated } from '@/design-system/wheels/rendering/Illustrated/Illustrated';
import type { ComponentType } from 'react';
import { TeaRoom } from '@/design-system/wheels/designs/TeaRoom/wheel/TeaRoom';
import { wheelDesigns, type DesignId, type Design } from '@/design-system/wheels';
import type { FaceProps } from '@/design-system/wheels/rendering/faceTypes';

type Artwork = (typeof wheelDesigns)[DesignId]['artwork'] | 'flowing';

function illustrated(motif: 'lotus' | 'ink' | 'mountain' | 'ripple') {
  return function Plate({
    tree,
    choices,
    destination,
    inkBands,
    infusion,
    projection,
    fanOpening,
  }: FaceProps) {
    return (
      <Illustrated
        tree={tree}
        selected={choices.selected}
        onPick={choices.onPick}
        inkBands={inkBands}
        inspectFan={destination === 'fan'}
        motif={motif}
        infusion={infusion}
        projection={projection}
        fanOpening={fanOpening}
      />
    );
  };
}

function grouped(face: 'cloudy-mountains' | 'flowing') {
  return function Print({ destination, tree, compact, choices, mini, projection }: FaceProps) {
    return (
      <Flowing
        inspect={destination === 'list' || destination === 'center'}
        face={face}
        tree={tree}
        compact={compact}
        choices={choices}
        miniature={mini}
        projection={projection}
      />
    );
  };
}

export const faces = {
  classic: TeaRoom,
  flowing: grouped('flowing'),
  'cloudy-mountains': grouped('cloudy-mountains'),
  shino: ({ tree, compact, projection, mini, intensity, choices }: FaceProps) => (
    <Shino
      key={tree.children[0]?.id}
      tree={tree}
      compact={compact}
      projection={projection}
      miniature={mini}
      intensity={intensity}
      {...choices}
    />
  ),
  citrus: ({ tree, destination, compact, choices, mini, projection }: FaceProps) => (
    <Citrus
      inspect={destination === 'list'}
      tree={tree}
      compact={compact}
      choices={choices}
      miniature={mini}
      projection={projection}
    />
  ),
  minimalist: ({ model, choices, mini }: FaceProps) => (
    <Minimalist model={model} choices={choices} miniature={mini} />
  ),
  ink: illustrated('ink'),
  ripple: illustrated('ripple'),
  lotus: illustrated('lotus'),
  mountain: illustrated('mountain'),
} satisfies Record<Artwork, ComponentType<FaceProps>>;

export function wheelViewBox(style: DesignId, art: Artwork, projection?: boolean) {
  const entry: Design = wheelDesigns[style];
  const radius =
    art === 'minimalist'
      ? 510
      : projection
        ? (entry.projectionRadius ?? entry.radius)
        : entry.radius;
  return [-radius, -radius, 2 * radius, 2 * radius].join(' ');
}
