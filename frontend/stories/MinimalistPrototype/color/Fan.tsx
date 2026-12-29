import { useId } from 'react';
import { Target, sector, spokenLabel } from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  positions,
  rotate,
  subdivide,
  hasPick,
} from '@stories/MinimalistPrototype/model';
import { Face, TextRow } from '@stories/MinimalistPrototype/Elements';
import { Aroma, Badge } from '@stories/MinimalistPrototype/color/Common';
import { useTones } from '@stories/MinimalistPrototype/color/tones';
import s from '@stories/MinimalistPrototype/color/Color.module.css';

function Center({ chart }: Drawing) {
  const { tone, deep } = useTones();
  const n = chart.family.groups.length;
  const step = n >= 5 ? 53 : 65;
  const groups = chart.family.groups.map((group, i) => {
    const toggle = () => {
      chart.open(chart.family, group);
      chart.pick(group.name);
    };
    const y = (i - (n - 1) / 2) * step + 29;
    return (
      <TextRow
        key={group.name[0]}
        chart={chart}
        y={y}
        label={group.name}
        action={toggle}
        tier="group"
        size={n > 4 ? 27 : 30}
        active={chart.picks.includes(group.name)}
        width={Math.abs(y) > 120 ? 275 : 355}
      />
    );
  });
  const family = chart.family.brief[chart.lang].toUpperCase();
  return (
    <g>
      <circle r={235} fill={tone(chart.family, 0.29)} />
      <text
        fontSize={23}
        letterSpacing="3"
        textAnchor="middle"
        y={(-n * step) / 2 - 13}
        fill={deep(chart.family)}
        fontWeight={650}
      >
        {family}
      </text>
      {groups}
    </g>
  );
}

export function Terrace({ chart }: Drawing) {
  const { pigment, tone, deep, silk, charcoal } = useTones();
  const stations = positions('equal').map((position) => {
    const { family, index, angle, span } = position;
    const chosen = family === chart.family;
    const marks = subdivide(position)
      .flatMap((g) => g.leaves)
      .map((n) => (
        <path
          key={n.name[0]}
          d={sector(n.span - 0.26, 449, 488, 2)}
          transform={rotate(n.angle - angle)}
          fill={chart.picks.includes(n.name) ? charcoal : pigment(family)}
        />
      ));
    const blocks = subdivide(position, true).map((g) => (
      <path
        key={g.group.name[0]}
        d={sector(g.span - 0.66, 242, 285, 4)}
        transform={rotate(g.angle - angle)}
        fill={chart.picks.includes(g.group.name) ? charcoal : deep(family)}
      />
    ));
    const name = family.brief[chart.lang];
    const open = () => chart.open(family);
    return (
      <Target
        key={index}
        name={spokenLabel(family.name[chart.lang], name)}
        kind="family"
        angle={angle}
        active={chosen}
        action={open}
      >
        <path
          d={sector(span - 0.8, 290, 444, 8)}
          fill={chosen ? deep(family) : tone(family, 0.67)}
        />
        {blocks}
        {marks}
        <g transform={'translate(0 -369) ' + rotate(-angle)} fill={chosen ? silk : charcoal}>
          <text
            fontSize={27}
            textAnchor="middle"
            dominantBaseline="central"
            textLength={name.length > 7 ? 107 : undefined}
            lengthAdjust="spacingAndGlyphs"
            fontWeight={chosen ? 700 : 500}
          >
            {name}
          </text>
          {hasPick(chart, family) && <circle cy="25" r={5} />}
        </g>
      </Target>
    );
  });
  return (
    <Face chart={chart}>
      {stations}
      <Center chart={chart} />
    </Face>
  );
}

// Turn each family through the same angle from hub to rim, preserving the width of every slice.
function point(radius: number, angle: number) {
  const a = (angle * Math.PI) / 180;
  return [radius * Math.sin(a), -radius * Math.cos(a)].join(' ');
}
function sweep(angle: number, back = false) {
  const p = [
    point(96, angle - 38),
    point(155, angle - 34),
    point(224, angle - 14),
    point(302, angle),
  ];

  if (back) p.reverse();

  return p;
}
function ribbon(span: number) {
  const a = sweep(-span / 2);
  const b = sweep(span / 2, true);
  return (
    'M' +
    a[0] +
    ' C' +
    a.slice(1).join(' ') +
    ' A302 302 0 0 1 ' +
    b[0] +
    ' C' +
    b.slice(1).join(' ') +
    ' A96 96 0 0 0 ' +
    a[0] +
    'Z'
  );
}

function Ribbon({ position, chart }: Drawing & { position: Position }) {
  const { tone, deep, silk, charcoal } = useTones();
  const id = useId();
  const { family, angle, span } = position;
  const active = chart.family === family;
  const label = family.brief[chart.lang];
  const select = () => chart.open(family);
  const curve = sweep(0, Math.sin(((angle + 12) * Math.PI) / 180) < 0);
  const d = 'M' + curve[0] + ' C' + curve.slice(1).join(' ');
  const groups = subdivide(position).map((g) => (
    <path
      d={sector(g.span - 0.5, 306, 321, 3)}
      transform={rotate(g.angle - angle)}
      key={g.group.name[0]}
      fill={deep(family)}
    />
  ));
  return (
    <Target
      name={spokenLabel(family.name[chart.lang], label)}
      kind="family"
      angle={angle}
      active={active}
      action={select}
    >
      <path d={ribbon(span - 0.65)} fill={active ? deep(family) : tone(family, 0.95)} />
      {groups}
      <defs>
        <path id={id} d={d} />
      </defs>
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="25"
        fontWeight={active ? 700 : 550}
        fill={active ? silk : charcoal}
        textLength={label.length > 10 ? 169 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        <textPath href={'#' + id} startOffset="50%">
          {label}
        </textPath>
      </text>
    </Target>
  );
}

export function Twist({ chart }: Drawing) {
  const { pigment, tone, charcoal } = useTones();
  const slices = positions('notes').map((position) => {
    const { family, index } = position;
    const marks = subdivide(position)
      .flatMap((g) => g.leaves)
      .map((note) => {
        const picked = chart.picks.includes(note.name);
        return (
          <g key={note.name[0]}>
            <g className={s.large}>
              <Aroma
                note={note}
                chart={chart}
                position={position}
                shade={tone(family, 0.42)}
                from={325}
                to={488}
                size={16}
                edge
                space={0.14}
              />
            </g>
            <g className={s.small}>
              <path
                d={sector(note.span - 0.29, 325, 382, 3)}
                transform={rotate(note.angle)}
                fill={picked ? charcoal : pigment(family)}
              />
            </g>
          </g>
        );
      });
    return (
      <g key={index}>
        <Ribbon position={position} chart={chart} />
        {marks}
      </g>
    );
  });
  return (
    <Face chart={chart}>
      <g className={s.twist}>
        {slices}
        <Badge chart={chart} r={91} light />
      </g>
    </Face>
  );
}
