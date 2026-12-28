import { ArcLabel } from '@/design-system';
import type { ProfileGroup } from '@/shared/types/profile';
import { gold } from '@/design-system/profile/styles/ripple/pigments';
import { Frame } from '@/design-system/organisms/AromaCircle/Illustrated/art/Frame';
import { Lake } from '@/design-system/organisms/AromaCircle/Illustrated/Ripple/Lake/Lake';
import { Rim } from '@/design-system/organisms/AromaCircle/Illustrated/Ripple/Rim';
import { paper, rad, sector } from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import { Choice } from '@/design-system/organisms/AromaCircle/Illustrated/details/Choice';
import type { Plate } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import s from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated.module.css';

type Props = { plate: Plate; infusion?: ProfileGroup; projection?: boolean };

// Keep taste and character on the lake frame, separate from the measured aroma bearings.
function LakeFrame({ plate }: { plate: Plate }) {
  const inner = plate.inner.flatMap((family) => family.leaves.map((node) => ({ family, node })));
  const step = 360 / Math.max(1, inner.length);
  const marks = inner.map(({ family, node }, index) => {
    const label = node.label(plate.language);
    const angle = (index + 0.5) * step;
    const path = sector(261, 292, step * 0.49);
    return (
      <Choice
        key={node.id}
        family={family}
        plate={plate}
        node={node}
        transform={`rotate(${angle})`}
      >
        <path d={path} fill={node.getColor()} fillOpacity=".42" />
        <path d={path} className={s.hit} />
        <ArcLabel
          label={label}
          radius={276}
          reverse={Math.cos(angle * rad) < 0}
          length={Math.min(label.length * 8.2, step * rad * 253)}
          size={15}
          weight={plate.selected.includes(node.id) ? 700 : 450}
        />
      </Choice>
    );
  });
  return (
    <>
      <g transform={inner.length ? 'scale(.88)' : undefined}>
        <Lake />
      </g>
      {marks}
    </>
  );
}

export function Ripple({ plate, projection, infusion }: Props) {
  const rim = plate.families.map((family) => (
    <Rim infusion={infusion} key={family.node.id} family={family} plate={plate} />
  ));
  return (
    <g className={s.art}>
      <circle r="483" fill={paper} fillOpacity=".85" />
      <Frame color={gold} />
      <g className={projection ? s.source : undefined}>
        <LakeFrame plate={plate} />
      </g>
      {rim}
    </g>
  );
}
