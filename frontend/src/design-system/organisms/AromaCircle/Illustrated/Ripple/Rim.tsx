import { color } from 'd3';
import { AromaTree } from '@/shared/models/wheel';
import type { ProfileGroup } from '@/shared/types/profile';
import { blue, cream } from '@/design-system/profile/styles/ripple/pigments';
import {
  arc,
  paper,
  rad,
  sector,
  series,
  soot,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import { Caption } from '@/design-system/organisms/AromaCircle/Illustrated/details/Caption';
import { Choice } from '@/design-system/organisms/AromaCircle/Illustrated/details/Choice';
import type { Family, Plate } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import s from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated.module.css';

type RimProps = { family: Family; plate: Plate; infusion?: ProfileGroup };

function Subgroups({ family, plate }: RimProps) {
  const { leaves, spread, angle } = family;
  const half = spread / 2;
  const step = spread / leaves.length;
  const categories = family.rows
    .filter((row) => row instanceof AromaTree)
    .map((group) => {
      const children = group.leaves();
      const span = children.length * step;
      const bearing = leaves.indexOf(children[0]) * step + span / 2 - half;
      const label = group.label(plate.language);
      return (
        <g
          key={group.id}
          transform={`rotate(${bearing})`}
          data-category={group.id}
          role="img"
          aria-label={label}
        >
          <path d={sector(425, 439, span * 0.49)} fill={paper} />
          <Caption
            angle={angle + bearing}
            label={label}
            size={11.5}
            r={432}
            width={span * rad * 410}
          />
        </g>
      );
    });
  return <>{categories}</>;
}

type MarkProps = {
  bearing: number;
  ink: string;
  selected: boolean;
  infusion?: ProfileGroup;
  id: string;
};

function Mark({ bearing, ink, selected, infusion, id }: MarkProps) {
  return (
    <>
      <circle
        cy="-301"
        r={selected ? 7.7 : 2.55}
        stroke={selected ? paper : ink}
        fill={selected ? ink : paper}
        strokeWidth={selected ? 1.6 : 1}
      />
      {selected && infusion && (
        <text
          transform={`translate(0 -301) rotate(${-bearing})`}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="12"
          fill={paper}
        >
          {infusion.intensities?.[id] ?? '–'}
        </text>
      )}
    </>
  );
}

function Notes({ family, plate, infusion, ink }: RimProps & { ink: string }) {
  const { leaves, spread, angle } = family;
  const half = spread / 2;
  const step = spread / leaves.length;
  const strip = sector(302, 422, step * 0.477);
  const choices = leaves.map((leaf, index) => {
    const rotation = (index + 0.5) * step - half;
    const bearing = angle + rotation;
    const selected = plate.selected.includes(leaf.id);
    const label = leaf.label(plate.language);
    const size = Math.min(15.1, step * 5.04);
    return (
      <Choice
        key={leaf.id}
        family={family}
        plate={plate}
        node={leaf}
        transform={`rotate(${rotation})`}
      >
        <path
          d={strip}
          fill={selected ? ink : leaf.getColor()}
          fillOpacity={selected ? 1 : 0.4}
          stroke={selected ? ink : paper}
          strokeWidth=".85"
        />
        {!selected && <path d={strip} className={s.hit} />}
        <text
          transform={`translate(0 -362) rotate(${Math.sin(bearing * rad) < 0 ? 90 : -90})`}
          fill={selected ? paper : soot}
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={size}
          textLength={label.length * size * 0.64 > 106 ? 106 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {label}
        </text>
        <Mark id={leaf.id} bearing={bearing} ink={ink} selected={selected} infusion={infusion} />
      </Choice>
    );
  });
  return <>{choices}</>;
}

export function Rim({ family, plate, infusion }: RimProps) {
  const { node, leaves, spread, angle } = family;
  const half = spread / 2;

  const ink = color(family.color)?.darker(2.4).formatHex() ?? blue;
  const chosen = leaves.some((leaf) => plate.selected.includes(leaf.id));
  const title = node.label(plate.language);
  const tracks = series(4).map((i) => (
    <path
      key={i}
      d={arc(428 + 3 * i, -half + 0.25, half - 0.25)}
      stroke={i % 2 ? cream : ink}
      strokeWidth={i % 2 ? 1.5 : 1}
      opacity=".82"
      fill="none"
    />
  ));
  return (
    <g transform={`rotate(${angle})`}>
      <g
        data-category={node instanceof AromaTree ? node.id : undefined}
        aria-label={title}
        role="img"
      >
        <path
          d={sector(425, 474, half - 0.12)}
          fill={family.color}
          fillOpacity={chosen ? 0.48 : 0.23}
          stroke={paper}
          strokeWidth="1.7"
        />
        {tracks}
        <Caption label={title} angle={angle} r={453} size={22} width={(spread - 0.6) * rad * 420} />
      </g>
      <Subgroups family={family} plate={plate} />
      <Notes family={family} plate={plate} ink={ink} infusion={infusion} />
    </g>
  );
}
