import type { InkBands } from '@/design-system/wheels/designs/InkCurrents/wheel/Currents/Bands';
import type { ProfileGroup } from '@/shared/types/profile';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { layout, type AromaTree, type Aroma } from '@/shared/models/wheel';
import { maxRadius, wheelSize } from '@/shared/models/profile';
import { families, type Plate } from '@/design-system/wheels/rendering/Illustrated/families';
import { Petals } from '@/design-system/wheels/designs/LotusFolio/wheel/Petals';
import { Currents } from '@/design-system/wheels/designs/InkCurrents/wheel/Currents/Currents';
import { Ripple } from '@/design-system/wheels/designs/RipplePools/wheel/Ripple';
import { Mountain } from '@/design-system/wheels/designs/MountainFan/wheel/Mountain';
import {
  gilt,
  paper,
  rad,
  sector,
  series,
  soot,
} from '@/design-system/wheels/rendering/Illustrated/art/geometry';
import s from '@/design-system/wheels/rendering/Illustrated/Illustrated.module.css';

const designs = { lotus: Petals, ink: Currents, mountain: Mountain };
type Props = {
  tree: AromaTree;
  selected: string[];
  onPick?: (a: Aroma) => void;
  motif: keyof typeof designs | 'ripple';
  projection?: boolean;
  fanOpening?: number;
  inspectFan?: boolean;
  inkBands?: InkBands;
  infusion?: ProfileGroup;
};

function MeasuredRing({ plate, outer, step }: { plate: Plate; outer: Aroma[]; step: number }) {
  const unit = 1000 / wheelSize;
  const inner = maxRadius * unit + 10;
  const rim = 246 * unit;
  const sectorPath = sector(inner, rim - 4, step * 0.477);
  const guides = series(5).map((i) => (
    <circle
      key={i}
      r={((i + 1) * maxRadius * unit) / 5}
      stroke={gilt}
      fill="none"
      strokeOpacity=".41"
      strokeDasharray={i % 2 ? '3 3' : undefined}
    />
  ));
  const labels = outer.map((leaf, index) => {
    const angle = (index + 0.5) * step;
    const active = plate.selected.includes(leaf.id);
    const color = leaf.getColor();
    const label = leaf.label(plate.language);
    return (
      <g key={leaf.id} data-slot={leaf.id} data-angle={angle} transform={`rotate(${angle})`}>
        <path
          d={sectorPath}
          fill={color}
          fillOpacity={active ? 1 : 0.33}
          stroke={active ? gilt : paper}
        />
        <text
          transform={`translate(0 -312) rotate(${angle < 180 ? -90 : 90})`}
          fill={soot}
          fontWeight={active ? 700 : 400}
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={Math.min(13.4, inner * step * rad * 0.92)}
          textLength={label.length > 12 ? 86 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {label}
        </text>
        <circle
          cy={-rim}
          r={active ? 6 : 2.5}
          fill={active ? soot : paper}
          stroke={active ? paper : soot}
        />
      </g>
    );
  });
  return (
    <g pointerEvents="none" aria-hidden="true">
      <circle r={rim} stroke={gilt} strokeWidth="1.8" fill={paper} />
      {guides}
      {labels}
    </g>
  );
}

export function Illustrated({
  tree,
  selected,
  onPick,
  motif,
  projection,
  fanOpening,
  inspectFan,
  inkBands,
  infusion,
}: Props) {
  const { i18n } = useTranslation();
  const model = useMemo(() => layout(tree), [tree]);
  const groups = useMemo(() => families(tree, model), [tree, model]);
  const plate = useMemo(
    () => ({ ...groups, selected, onPick, language: i18n.language }),
    [groups, selected, onPick, i18n.language],
  );
  const Design = motif === 'ripple' ? undefined : designs[motif];
  // The fan itself becomes the measured sectors. Only its inner ring fades in.
  const fan = motif === 'mountain';
  const measured = useMemo(
    () =>
      projection &&
      Design && (
        <g className={s.project}>
          {!fan && <Design plate={plate} open />}
          <MeasuredRing plate={plate} outer={model.outer} step={model.step} />
        </g>
      ),
    [projection, Design, plate, model, fan],
  );

  if (!Design) return <Ripple plate={plate} projection={projection} infusion={infusion} />;

  return (
    <g className={s.art}>
      <g className={projection && !fan ? s.source : undefined}>
        <Design
          plate={plate}
          inkBands={inkBands}
          inspectFan={inspectFan}
          opening={fanOpening ?? (projection ? 1 : 0)}
        />
      </g>
      {measured}
    </g>
  );
}
