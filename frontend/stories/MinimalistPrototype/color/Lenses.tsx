import type { Group } from '@stories/IndependentWheelPrototype/data/edition';
import { Curve, Radial, Target, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  positions,
  rotate,
  spread,
  subdivide,
  arcLength,
  hasPick,
} from '@stories/MinimalistPrototype/model';
import { Face, FamilyTarget } from '@stories/MinimalistPrototype/Elements';
import { Notes } from '@stories/MinimalistPrototype/layouts/Focus';
import { Badge, Aroma, HeaderBand } from '@stories/MinimalistPrototype/color/Common';
import { useTones } from '@stories/MinimalistPrototype/color/tones';

export function Mosaic({ chart }: Drawing) {
  const { tone, deep, silk, charcoal } = useTones();
  const families = positions('groups').map((position) => {
    const { family, index } = position;
    const groups = subdivide(position, true).map((part, i) => {
      const open = () => chart.open(family, part.group);
      const selected = part.group === chart.group;
      const caption = part.group.name[chart.lang];
      const tiles = part.leaves.map((note, j) => (
        <path
          key={note.name[0]}
          d={sector(note.span - 0.24, 452, 488, 2)}
          transform={rotate(note.angle - part.angle)}
          fill={chart.picks.includes(note.name) ? charcoal : tone(family, j % 2 ? 0.95 : 0.63)}
        />
      ));
      return (
        <Target
          key={caption}
          kind="group"
          name={caption}
          angle={part.angle}
          active={selected}
          action={open}
        >
          <path
            d={sector(part.span - 0.35, 224, 370, 4)}
            fill={selected ? deep(family) : tone(family, i % 2 ? 0.46 : 0.31)}
          />
          <g fill={selected ? silk : charcoal}>
            <Radial angle={part.angle} radius={297} label={caption} max={126} size={21} />
          </g>
          {tiles}
        </Target>
      );
    });
    return (
      <g key={index}>
        {groups}
        <HeaderBand position={position} chart={chart} from={375} to={447} reverse round={6} />
      </g>
    );
  });
  return (
    <Face chart={chart}>
      {families}
      <circle r={218} fill={tone(chart.family, 0.28)} />
      <Notes chart={chart} />
    </Face>
  );
}

function Expanded({ chart, position }: Drawing & { position: Position }) {
  const { pigment, tone, silk, charcoal } = useTones();
  const { family } = position;
  const parts = subdivide(position, true).map((g, i) => {
    const select = () => {
      chart.open(family, g.group);
      chart.pick(g.group.name);
    };
    const active = chart.picks.includes(g.group.name);
    const notes = g.leaves.map((note) => (
      <Aroma
        key={note.name[0]}
        note={note}
        chart={chart}
        position={position}
        shade={tone(family, i % 2 ? 0.3 : 0.43)}
        from={239}
        to={413}
        size={27}
        space={0.35}
      />
    ));
    return (
      <g key={g.group.name[0]}>
        <Target
          name={g.group.name[chart.lang]}
          action={select}
          angle={g.angle}
          kind="group"
          active={active}
        >
          <path d={sector(g.span - 0.6, 155, 234, 3)} fill={active ? charcoal : pigment(family)} />
          <g fill={active ? silk : charcoal}>
            <Curve
              label={g.group.name[chart.lang]}
              max={arcLength(g.span, 194) - 16}
              angle={g.angle}
              radius={194}
              size={family.groups.length > 3 ? 20 : 22}
              weight={550}
            />
          </g>
        </Target>
        {notes}
      </g>
    );
  });
  return (
    <g>
      {parts}
      <HeaderBand chart={chart} position={position} from={417} to={488} reverse large />
    </g>
  );
}

export function Bloom({ chart }: Drawing) {
  const { tone, deep, charcoal } = useTones();
  const slices = spread(chart.family).map((position) => {
    const { family, index, span, angle } = position;

    if (family === chart.family) return <Expanded chart={chart} key={index} position={position} />;

    const marks = subdivide(position)
      .flatMap((part) => part.leaves)
      .map((n) => (
        <path
          key={n.name[0]}
          d={sector(n.span - 0.19, 440, 488, 2)}
          transform={rotate(n.angle - angle)}
          fill={chart.picks.includes(n.name) ? charcoal : deep(family)}
        />
      ));
    return (
      <FamilyTarget key={index} chart={chart} position={position} from={155} to={488}>
        <path d={sector(span - 0.46, 155, 436, 3)} fill={tone(family, 0.71)} />
        {marks}
        <g fill={charcoal}>
          <Radial
            label={family.brief[chart.lang]}
            angle={angle}
            radius={305}
            size={33}
            max={229}
            weight={500}
          />
          {hasPick(chart, family) && <circle cy="-182" r={6} />}
        </g>
      </FamilyTarget>
    );
  });
  return (
    <Face chart={chart}>
      {slices}
      <Badge chart={chart} r={149} />
    </Face>
  );
}

function Track({
  chart,
  group,
  radius,
  gap,
  index,
}: Drawing & { group: Group; radius: number; gap: number; index: number }) {
  const { tone, deep, silk, charcoal } = useTones();
  const step = 360 / (group.notes.length + 1);
  const max = arcLength(step, radius) - 16;
  const half = gap * 0.48;
  const broad = () => {
    chart.open(chart.family, group);
    chart.pick(group.name);
  };
  const chosen = chart.picks.includes(group.name);
  const notes = group.notes.map((note, i) => {
    const angle = (i + 1) * step;
    const selected = chart.picks.includes(note);
    const pick = () => {
      chart.open(chart.family, group);
      chart.pick(note);
    };
    return (
      <Target
        key={note[0]}
        name={note[chart.lang]}
        kind="note"
        active={selected}
        action={pick}
        angle={angle}
      >
        <path
          d={sector(step - 0.8, radius - half, radius + half, 6)}
          fill={
            selected
              ? charcoal
              : tone(
                  chart.family,
                  0.63 - (0.35 * index) / chart.family.groups.length - (i % 2) * 0.12,
                )
          }
        />
        <g fill={selected ? silk : charcoal}>
          <Curve
            angle={angle}
            label={note[chart.lang]}
            radius={radius}
            size={29}
            weight={selected ? 700 : 450}
            max={max}
          />
        </g>
      </Target>
    );
  });
  return (
    <g>
      <Target name={group.name[chart.lang]} kind="group" angle={0} active={chosen} action={broad}>
        <path
          d={sector(step - 0.8, radius - half, radius + half, 6)}
          fill={chosen ? charcoal : deep(chart.family)}
        />
        <g fill={silk}>
          <Curve
            label={group.name[chart.lang].toUpperCase()}
            angle={0}
            radius={radius}
            size={21}
            weight={600}
            max={max}
          />
        </g>
      </Target>
      {notes}
    </g>
  );
}

export function Layers({ chart }: Drawing) {
  const gap = Math.min(106, 324 / chart.family.groups.length);
  const tracks = chart.family.groups.map((group, i) => (
    <Track
      key={group.name[0]}
      chart={chart}
      group={group}
      index={i}
      radius={385 - (i + 0.5) * gap}
      gap={gap}
    />
  ));
  const rim = positions('equal').map((position) => (
    <HeaderBand
      key={position.index}
      chart={chart}
      position={position}
      from={391}
      to={488}
      large
      round={7}
    />
  ));
  return (
    <Face chart={chart}>
      {rim}
      {tracks}
      <Badge chart={chart} r={380 - chart.family.groups.length * gap} />
    </Face>
  );
}
