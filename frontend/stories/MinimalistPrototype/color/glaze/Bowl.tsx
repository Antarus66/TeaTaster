import { useId, useMemo, type ReactNode } from 'react';
import { Radial, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import { Face, FamilyTarget } from '@stories/MinimalistPrototype/Elements';
import {
  type Drawing,
  type Position,
  positions,
  subdivide,
  rotate,
  hasPick,
} from '@stories/MinimalistPrototype/model';
import { Aroma, Badge, HeaderBand } from '@stories/MinimalistPrototype/color/Common';
import { GlazeCenter } from '@stories/MinimalistPrototype/color/Spectrum';
import { botanical } from '@stories/MinimalistPrototype/color/preview/botanical';
import {
  paintBowl,
  type Finish,
  type GlazeLayout,
} from '@stories/MinimalistPrototype/color/glaze/surface';
import { Rim, rimColor, ink } from '@stories/MinimalistPrototype/color/glaze/Rim';
import { WhiteGlaze } from '@stories/MinimalistPrototype/color/glaze/WhiteGlaze';
import s from '@stories/MinimalistPrototype/color/Color.module.css';

const layout = positions('notes');
const rounding = { Pearl: 13, Confluence: 5, Celadon: 18, Sancai: 9 };
export type Dividers = 'none' | 'groups' | 'families';
type BowlProps = Drawing & { finish: Finish; dividers: Dividers };
type Slice = BowlProps & { position: Position };

export function Surface({
  finish,
  compact = false,
  chart,
  dividers,
  layout,
  children,
}: BowlProps & { compact?: boolean; layout?: GlazeLayout; children?: ReactNode }) {
  const id = useId();
  const hasPool = chart.overview !== undefined;
  const image = useMemo(
    () => paintBowl(finish, compact, hasPool, layout),
    [finish, compact, hasPool, layout],
  );
  const r = layout?.rim ?? (compact ? 425 : 414);
  const inside = layout?.well ?? (compact ? 171 : 224);
  return (
    <g pointerEvents="none" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={sector(360, chart.overview?.visible ? 0 : inside, r, 0)} clipRule="evenodd" />
        </clipPath>
      </defs>
      <g clipPath={'url(#' + id + ')'}>
        <image x={-r} y={-r} width={r * 2} height={r * 2} href={image} />
        {children}
        {dividers !== 'none' && (
          <WhiteGlaze
            layout={layout?.families}
            rim={r}
            well={inside}
            compact={compact}
            familiesOnly={dividers === 'families'}
            overview={Boolean(chart.overview?.visible)}
          />
        )}
      </g>
    </g>
  );
}

function Band({ chart, position, finish, dividers }: Slice) {
  const id = useId();
  const { family } = position;
  const groups = subdivide(position).map((part, i) => {
    const mark = dividers === 'families' ? position : part;
    const notes = part.leaves.map((note) => (
      <Aroma
        key={note.name[0]}
        note={note}
        chart={chart}
        position={position}
        shade="transparent"
        from={224}
        to={414}
        size={15}
      />
    ));
    return (
      <g key={part.group.name[0]}>
        {notes}
        {!chart.overview?.visible && (dividers !== 'families' || i === 0) && (
          <path
            d={sector(mark.span - 0.7, 207, 220, 4)}
            transform={rotate(mark.angle)}
            fill={botanical.pigment(family)}
            pointerEvents="none"
          />
        )}
      </g>
    );
  });
  return (
    <g>
      <defs>
        <Rim id={id} position={position} finish={finish} />
      </defs>
      {groups}
      <HeaderBand
        chart={chart}
        position={position}
        from={418}
        to={488}
        round={rounding[finish]}
        rim={{ fill: 'url(#' + id + ')', ink }}
      />
    </g>
  );
}

function CompactRings({ chart, position, finish, dividers }: Slice) {
  const { family, angle, span } = position;
  const edge = rimColor(family, finish);
  const groups = subdivide(position);

  if (dividers === 'families') {
    const picks = groups
      .flatMap((group) => group.leaves)
      .filter((note) => chart.picks.includes(note.name))
      .map((note) => (
        <circle
          key={note.name[0]}
          transform={rotate(note.angle - angle)}
          cy={-459}
          r={6}
          fill={botanical.silk}
        />
      ));
    return (
      <g>
        <path d={sector(span - 0.75, 431, 487, 5)} fill={edge} />
        {!chart.overview?.visible && (
          <path d={sector(span - 0.85, 105, 167, 3)} fill={botanical.tone(family, 0.49)} />
        )}
        {picks}
      </g>
    );
  }

  const whiteGlaze = dividers === 'groups';
  return groups.map((g) => {
    const notes = g.leaves.map((n, i) => {
      const start = whiteGlaze && i === 0 ? 0.28 : 0;
      const end = whiteGlaze && i === g.leaves.length - 1 ? 0.28 : 0;
      return (
        <path
          key={n.name[0]}
          transform={rotate(n.angle - angle + (start - end) / 2)}
          d={sector(n.span - 0.34 - start - end, 431, 487, 2)}
          fill={chart.picks.includes(n.name) ? botanical.silk : edge}
        />
      );
    });
    return (
      <g key={g.group.name[0]}>
        {!chart.overview?.visible && (
          <path
            d={sector(g.span - 0.55, 105, 167, 2)}
            fill={botanical.tone(family, 0.49)}
            transform={rotate(g.angle - angle)}
          />
        )}
        {notes}
      </g>
    );
  });
}

function Compact(props: Slice) {
  const { chart, position, dividers } = props;
  const { family, angle, span } = position;
  const active = !chart.overview?.visible && chart.family === family;
  return (
    <FamilyTarget
      chart={chart}
      position={position}
      from={chart.overview?.visible ? 171 : 101}
      to={490}
    >
      <path
        d={sector(span, 171, 425, 0)}
        fill="transparent"
        stroke={dividers !== 'none' || chart.overview?.visible ? 'none' : botanical.silk}
        strokeWidth={2}
      />
      <CompactRings {...props} />
      <g fill={botanical.charcoal}>
        <Radial
          label={family.brief[chart.lang]}
          angle={angle}
          radius={301}
          max={197}
          size={34}
          weight={active ? 700 : 450}
        />
        {hasPick(chart, family) && <circle cy="-191" r={6} />}
        {active && <path d={sector(span * 0.68, 411, 424, 3)} />}
      </g>
    </FamilyTarget>
  );
}

export function Bowl(props: BowlProps) {
  const { chart } = props;
  const bands = layout.map((position) => (
    <Band {...props} position={position} key={position.index} />
  ));
  const compact = layout.map((position) => (
    <Compact {...props} position={position} key={position.index} />
  ));
  return (
    <Face chart={chart}>
      <g className={s.large}>
        <Surface {...props} />
        {bands}
        {!chart.overview?.visible && <GlazeCenter chart={chart} />}
      </g>
      <g className={s.small}>
        <Surface {...props} compact />
        {compact}
        {!chart.overview?.visible && <Badge chart={chart} r={98} />}
      </g>
    </Face>
  );
}
