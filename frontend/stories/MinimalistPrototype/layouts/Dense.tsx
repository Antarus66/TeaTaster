import { Radial, Target, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  ink,
  green,
  sheet,
  positions,
  rotate,
  subdivide,
  hasPick,
} from '@stories/MinimalistPrototype/model';
import { Face, FamilyTarget, Line, Rule, Leaf, Ring } from '@stories/MinimalistPrototype/Elements';
import s from '@stories/MinimalistPrototype/Minimal.module.css';

type Style = 'hairline' | 'edge' | 'wash';
type SliceProps = Drawing & { position: Position; style: Style };
const layout = positions('notes');

function Slice({ chart, position, style }: SliceProps) {
  const { family, span, angle } = position;
  const mono = style === 'hairline';
  const edge = style === 'edge';
  const groups = subdivide(position).map((part) => {
    const { group } = part;
    const chosen = chart.picks.includes(group.name);
    const toggle = () => {
      chart.open(family, group);
      chart.pick(group.name);
    };
    const notes = part.leaves.map((note) => (
      <Leaf
        key={note.name[0]}
        note={note}
        chart={chart}
        position={position}
        mode={edge ? 'text' : mono ? 'rule' : 'wash'}
        from={edge ? 276 : mono ? 244 : 224}
        to={edge ? 470 : mono ? 429 : 426}
        size={edge ? 16.7 : 15}
      />
    ));
    return (
      <g key={group.name[0]}>
        {mono && (
          <Target
            name={group.name[chart.lang]}
            action={toggle}
            active={chosen}
            kind="group"
            angle={part.angle}
          >
            <path d={sector(part.span, 104, 240, 0)} fill={chosen ? ink : 'transparent'} />
            <g fill={chosen ? sheet : ink}>
              <Radial
                angle={part.angle}
                radius={172}
                size={13.7}
                max={117}
                label={group.name[chart.lang]}
                weight={chosen ? 700 : 500}
              />
            </g>
            <Line from={104} to={239} angle={-part.span / 2} opacity={0.21} />
          </Target>
        )}
        {!mono && (
          <path
            d={sector(part.span - 0.75, edge ? 264 : 215, edge ? 267 : 220, 0)}
            fill={family.color}
            transform={rotate(part.angle)}
            pointerEvents="none"
          />
        )}
        {notes}
      </g>
    );
  });
  return (
    <g>
      {groups}
      {mono && <Line angle={angle - span / 2} from={104} to={483} opacity={0.57} />}
      {edge && (
        <path
          d={sector(span - 0.8, 479, 487, 0)}
          transform={rotate(angle)}
          fill={family.color}
          pointerEvents="none"
        />
      )}
      <Ring
        chart={chart}
        position={position}
        radius={edge ? 230 : 458}
        from={edge ? 195 : 430}
        to={edge ? 252 : 486}
        size={edge ? 19 : 22}
        style={edge ? 'plain' : mono ? 'solid' : 'wash'}
      />
    </g>
  );
}

function Compact({ chart, position, style }: SliceProps) {
  const { angle, span, family } = position;
  const active = chart.family === family;
  const edge = style === 'edge';
  const mono = style === 'hairline';
  const ticks = subdivide(position).map((g) => {
    const marks = g.leaves.map((note) => {
      const picked = chart.picks.includes(note.name);
      return (
        <Line
          key={note.name[0]}
          from={picked ? 421 : 449}
          to={477}
          angle={note.angle - angle}
          weight={picked ? 8 : 2}
          opacity={picked ? 1 : 0.55}
        />
      );
    });
    return <g key={g.group.name[0]}>{marks}</g>;
  });
  return (
    <FamilyTarget position={position} chart={chart} from={105} to={490}>
      <path
        d={sector(span - 0.45, 112, edge ? 432 : 481, 0)}
        fill={active ? (mono ? ink : green) : style === 'wash' ? family.color : 'transparent'}
        fillOpacity={active ? 1 : 0.26}
      />
      {mono && <Line from={113} to={481} angle={-span / 2} />}
      {edge && <path d={sector(span - 1, 452, 480, 0)} fill={family.color} />}
      <g fill={active ? sheet : ink} color={active ? sheet : ink}>
        {!edge && ticks}
        <Radial
          label={family.brief[chart.lang]}
          radius={edge ? 289 : 282}
          size={34}
          max={249}
          angle={angle}
          weight={active ? 650 : 400}
        />
        {hasPick(chart, family) && <circle cy="-156" r="7" />}
      </g>
    </FamilyTarget>
  );
}

function Dense({ chart, style }: Drawing & { style: Style }) {
  const slices = layout.map((position) => (
    <Slice key={position.index} position={position} chart={chart} style={style} />
  ));
  const compact = layout.map((position) => (
    <Compact key={position.index} position={position} chart={chart} style={style} />
  ));
  return (
    <Face chart={chart}>
      <g className={s.large}>
        {slices}
        {style === 'hairline' && (
          <>
            <Rule r={486} opacity={0.9} />
            <Rule r={430} />
            <Rule r={242} />
            <Rule r={103} />
          </>
        )}
      </g>
      <g className={s.small}>
        {compact}
        {style === 'hairline' && (
          <>
            <Rule r={481} weight={2} />
            <Rule r={112} weight={2} />
          </>
        )}
      </g>
    </Face>
  );
}
export function Hairline({ chart }: Drawing) {
  return <Dense chart={chart} style="hairline" />;
}
export function Edge({ chart }: Drawing) {
  return <Dense chart={chart} style="edge" />;
}
export function Wash({ chart }: Drawing) {
  return <Dense chart={chart} style="wash" />;
}
