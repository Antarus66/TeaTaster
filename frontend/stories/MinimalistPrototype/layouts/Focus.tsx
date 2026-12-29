import type { Group } from '@stories/IndependentWheelPrototype/data/edition';
import { Curve, Radial, Target, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  ink,
  sheet,
  positions,
  rotate,
  spread,
  subdivide,
  arcLength,
  hasPick,
} from '@stories/MinimalistPrototype/model';
import {
  Face,
  FamilyTarget,
  Line,
  Rule,
  Leaf,
  Ring,
  TextRow,
} from '@stories/MinimalistPrototype/Elements';

export function Notes({ chart }: Drawing) {
  const n = chart.group.notes.length;
  const step = n === 6 ? 54 : 63;
  const rows = chart.group.notes.map((note, i) => {
    const toggle = () => chart.pick(note);
    const y = (i - (n - 1) / 2) * step;
    return (
      <TextRow
        key={note[0]}
        chart={chart}
        y={y}
        label={note}
        action={toggle}
        active={chart.picks.includes(note)}
        size={n === 6 ? 29 : 32}
        width={Math.abs(y) > 120 ? 282 : 350}
      />
    );
  });
  return <g>{rows}</g>;
}

export function Index({ chart }: Drawing) {
  const families = positions('groups').map((position) => {
    const { family, angle, span, index } = position;
    const groups = subdivide(position, true).map((g) => {
      const open = () => chart.open(family, g.group);
      const selected = g.group === chart.group;
      const caption = g.group.name[chart.lang];
      const ticks = g.leaves.map((note) => (
        <Line
          key={note.name[0]}
          from={chart.picks.includes(note.name) ? 458 : 471}
          to={487}
          weight={chart.picks.includes(note.name) ? 5 : 1.55}
          angle={note.angle - g.angle}
          opacity={0.75}
        />
      ));
      return (
        <Target
          key={caption}
          kind="group"
          name={caption}
          angle={g.angle}
          active={selected}
          action={open}
        >
          <path d={sector(g.span, 226, 392, 0)} fill={selected ? ink : 'transparent'} />
          <g fill={selected ? sheet : ink}>
            <Radial angle={g.angle} radius={309} label={caption} max={143} size={21} />
          </g>
          <Line angle={-g.span / 2} from={226} to={392} opacity={0.23} />
          {ticks}
        </Target>
      );
    });
    return (
      <g key={index}>
        {groups}
        <Line angle={angle - span / 2} from={226} to={459} opacity={0.75} />
        <Ring position={position} chart={chart} radius={427} from={392} to={458} size={24} />
      </g>
    );
  });
  return (
    <Face chart={chart}>
      {families}
      <Rule r={458} />
      <Rule r={392} />
      <Rule r={226} />
      <Notes chart={chart} />
    </Face>
  );
}

function Expanded({ chart, position }: Drawing & { position: Position }) {
  const { family, span } = position;
  const parts = subdivide(position, true).map((g) => {
    const select = () => chart.pick(g.group.name);
    const active = chart.picks.includes(g.group.name);
    const notes = g.leaves.map((note) => (
      <Leaf
        chart={chart}
        key={note.name[0]}
        note={note}
        position={position}
        size={27}
        from={239}
        to={412}
        mode="focus"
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
          <path
            d={sector(g.span - 0.6, 155, 234, 0)}
            fill={active ? ink : family.color}
            fillOpacity={active ? 1 : 0.31}
          />
          <g fill={active ? sheet : ink}>
            <Curve
              label={g.group.name[chart.lang]}
              max={arcLength(g.span, 194) - 16}
              angle={g.angle}
              radius={194}
              size={family.groups.length > 3 ? 20 : 22}
              weight={500}
            />
          </g>
        </Target>
        {notes}
        <Line angle={g.angle - g.span / 2} from={239} to={412} opacity={0.34} />
      </g>
    );
  });
  return (
    <g>
      {parts}
      <FamilyTarget position={position} chart={chart} from={416} to={484}>
        <path d={sector(span - 0.4, 416, 484, 0)} fill={family.color} fillOpacity=".53" />
        <g fill={ink}>
          <Curve
            label={family.name[chart.lang].toUpperCase()}
            radius={451}
            angle={0}
            size={27}
            weight={450}
            max={480}
          />
        </g>
      </FamilyTarget>
    </g>
  );
}

export function Fold({ chart }: Drawing) {
  const bands = spread(chart.family).map((position) => {
    const { family, angle, span, index } = position;

    if (family === chart.family) return <Expanded key={index} chart={chart} position={position} />;

    return (
      <FamilyTarget key={index} position={position} chart={chart} from={155} to={484}>
        <Line angle={-span / 2} from={155} to={484} opacity={0.34} />
        <Radial
          label={family.brief[chart.lang]}
          size={32}
          radius={330}
          angle={angle}
          max={247}
          weight={400}
        />
        {hasPick(chart, family) && <circle cy="-193" r="7" fill={ink} />}
      </FamilyTarget>
    );
  });
  return (
    <Face chart={chart}>
      {bands}
      <Rule r={484} />
      <Rule r={155} />
    </Face>
  );
}

function Track({
  chart,
  group,
  radius,
  gap,
}: Drawing & { group: Group; radius: number; gap: number }) {
  const count = group.notes.length;
  const step = 360 / (count + 1);
  const max = arcLength(step, radius) - 23;
  const half = gap * 0.46;
  const chosen = chart.picks.includes(group.name);
  const broad = () => chart.pick(group.name);
  const notes = group.notes.map((note, index) => {
    const angle = (index + 1) * step;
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
        <path d={sector(step - 0.8, radius - half, radius + half, 0)} fill="transparent" />
        <g fill={ink}>
          <Curve
            angle={angle}
            label={note[chart.lang]}
            radius={radius}
            size={29}
            weight={selected ? 700 : 450}
            max={max}
          />
        </g>
        {selected && (
          <path d={sector(Math.min(25, step * 0.6), radius + 20, radius + 25, 0)} fill={ink} />
        )}
        <circle transform={rotate(-step / 2)} cy={-radius} r="3" fill={ink} />
      </Target>
    );
  });
  return (
    <g>
      <Rule r={radius + gap / 2} opacity={0.32} />
      <Target name={group.name[chart.lang]} kind="group" angle={0} active={chosen} action={broad}>
        <path
          d={sector(step - 0.8, radius - half, radius + half, 0)}
          fill={chosen ? ink : 'transparent'}
        />
        <g fill={chosen ? sheet : ink}>
          <Curve
            label={group.name[chart.lang].toUpperCase()}
            angle={0}
            radius={radius}
            size={21}
            weight={600}
            max={max}
          />
        </g>
        <circle transform={rotate(-step / 2)} cy={-radius} r="3" fill={ink} />
      </Target>
      {notes}
    </g>
  );
}

export function Orbit({ chart }: Drawing) {
  const gap = Math.min(106, 324 / chart.family.groups.length);
  const tracks = chart.family.groups.map((group, i) => (
    <Track
      key={group.name[0]}
      chart={chart}
      group={group}
      radius={400 - (i + 0.5) * gap}
      gap={gap}
    />
  ));
  const rim = positions('equal').map((position) => (
    <Ring
      key={position.index}
      chart={chart}
      position={position}
      radius={451}
      from={405}
      to={481}
      size={25}
      style="rim"
    />
  ));
  return (
    <Face chart={chart}>
      {rim}
      {tracks}
      <Rule r={400 - chart.family.groups.length * gap} opacity={0.32} />
    </Face>
  );
}
