import type { ReactNode } from 'react';
import { ArcLabel } from '@/design-system';
import {
  Target,
  reverse,
  sector,
  spokenLabel,
} from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Dial,
  type Group,
  type Aroma,
  type Family,
  type Band,
  rad,
  rotate,
} from '@stories/PaperWheelPrototype/model';
import { Peg } from '@stories/PaperWheelPrototype/art/Mechanism';
import s from '@stories/PaperWheelPrototype/Sheet.module.css';

export function Arc({
  angle,
  span,
  radius,
  size,
  label,
}: {
  angle: number;
  span: number;
  radius: number;
  size: number;
  label: string;
}) {
  const upper = label.toUpperCase();
  return (
    <ArcLabel
      label={upper}
      radius={radius}
      size={size}
      length={Math.min(span * rad * radius - 18, upper.length * size * 0.62)}
      reverse={reverse(angle)}
      weight={400}
    />
  );
}

export function Word({
  angle,
  radius,
  room,
  size,
  label,
  bold = false,
  alignRim = false,
}: {
  angle: number;
  radius: number;
  room: number;
  size: number;
  label: string;
  bold?: boolean;
  alignRim?: boolean;
}) {
  const flip = Math.sin(angle * rad) < -0.0001;
  const estimate = [...label].reduce(
    (n, l) =>
      n +
      ('iíltfrjI .'.includes(l)
        ? 0.31
        : 'MWmwШЩЮЖФшщюж'.includes(l)
          ? 0.85
          : l.toUpperCase() === l
            ? 0.65
            : 0.55),
    0,
  );
  return (
    <text
      transform={'translate(0 ' + -radius + ') ' + rotate(flip ? 90 : -90)}
      dominantBaseline="central"
      textAnchor={alignRim ? (flip ? 'start' : 'end') : 'middle'}
      pointerEvents="none"
      fontWeight={bold ? 700 : 450}
      fontSize={size}
      textLength={estimate * size > room ? room : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
}

export function FamilyRim({ dial, band, inner }: { dial: Dial; band: Band; inner: number }) {
  const { family, span, angle } = band;
  const active = family === dial.selected;
  const radius = (inner + 480) / 2;
  const hasPick = band.groups.some((part) =>
    part.group.aromas.some((note) => dial.picks.includes(note.seed)),
  );
  const chooseFamily = () => dial.inspect(active ? undefined : family);
  return (
    <Target
      name={spokenLabel(family.name[dial.lang], family.brief[dial.lang])}
      kind="family"
      angle={angle}
      action={chooseFamily}
      active={active}
    >
      <path
        d={sector(span, inner, 480, 0)}
        stroke="currentColor"
        strokeWidth="1.25"
        fill={active ? family.deep : family.pigment}
        fillOpacity={active ? 1 : 0.73}
      />
      <path
        d={sector(span, inner, inner + 6, 0)}
        fill={active ? 'var(--tt-color-panel)' : family.deep}
        opacity={active ? 0.68 : 0.85}
        pointerEvents="none"
      />
      <g fill={active ? 'var(--tt-color-panel)' : 'currentColor'}>
        <Arc
          angle={angle}
          span={span}
          radius={radius + 2}
          size={dial.compact ? 33 : 22}
          label={family.brief[dial.lang]}
        />
      </g>
      {hasPick && (
        <path
          transform="translate(0 -477)"
          d="M-6 0L0 7 6 0 0 -7Z"
          fill="var(--tt-color-error)"
          stroke="var(--tt-color-panel)"
          strokeWidth="1.2"
        />
      )}
      {dial.plate !== 'leaf' && (
        <g transform={rotate(-span / 2)} pointerEvents="none">
          <Peg r={dial.compact ? 6 : 4.2} y={-radius} />
        </g>
      )}
    </Target>
  );
}

type LeafProps = {
  dial: Dial;
  family: Family;
  group: Group;
  note: Aroma;
  angle: number;
  span: number;
  large?: boolean;
};
export function Leaf({ dial, family, group, note, angle, span, large = false }: LeafProps) {
  const picked = dial.picks.includes(note.seed);
  const name = note.label[dial.lang];
  function toggle() {
    dial.inspect(family, group);
    dial.toggle(note.seed);
  }
  const start = large ? 268 : 247;
  const end = large ? (dial.compact ? 399 : 415) : 424;
  return (
    <Target name={name} action={toggle} active={picked} angle={angle} kind="note">
      <path
        d={sector(span - 0.06, start, end, 0)}
        fill={picked ? family.deep : group.tint}
        fillOpacity={picked ? 1 : large ? 0.2 : 0.075}
      />
      <g fill={picked ? 'var(--tt-color-panel)' : 'currentColor'} className={s.leaf}>
        {large && (
          <path
            stroke={family.deep}
            transform={rotate(span / 2)}
            d={'M0 -' + (start + 12) + 'V-' + (end - 12)}
            opacity=".58"
            strokeWidth="1"
          />
        )}
        <circle
          cy={-end + (large ? 15 : 9)}
          r={large ? 7 : 4}
          fill={picked ? 'var(--tt-color-panel)' : large ? family.pigment : 'none'}
          stroke={picked ? 'var(--tt-color-panel)' : family.deep}
          strokeWidth={large ? 1.7 : 1.15}
        />
        {large ? (
          <LargeName name={name} angle={angle} compact={dial.compact} selected={picked} />
        ) : (
          <Word
            angle={angle}
            radius={404}
            room={148}
            size={15.9}
            alignRim
            label={name}
            bold={picked}
          />
        )}
      </g>
    </Target>
  );
}

// An enlarged arc leaves enough space for a second line in all three languages.
function LargeName({
  name,
  angle,
  compact,
  selected,
}: {
  name: string;
  angle: number;
  compact: boolean;
  selected: boolean;
}) {
  const parts = name.split(' ');
  const split = name.length > 12 && parts.length > 1;
  const middle = Math.ceil(parts.length / 2);
  const lines = split ? [parts.slice(0, middle).join(' '), parts.slice(middle).join(' ')] : [name];
  const caption = lines.map((label, i) => {
    const y = split ? (i === 0 ? 1 : -1) * (reverse(angle) ? -1 : 1) * 16 : 0;
    const r = (compact ? 324 : 333) + y;
    const size = compact ? 33 : 25;
    return (
      <ArcLabel
        key={i}
        label={split && i === 0 ? label + ' ' : label}
        size={size}
        radius={r}
        length={Math.min(146, label.length * size * 0.51)}
        reverse={reverse(angle)}
        weight={selected ? 700 : 450}
      />
    );
  });
  return <g>{caption}</g>;
}

export function Subgroup({
  dial,
  family,
  group,
  angle,
  children,
}: {
  dial: Dial;
  family: Family;
  group: Group;
  angle: number;
  children: ReactNode;
}) {
  const inspectGroup = () => dial.inspect(family, group);
  return (
    <Target
      name={group.name[dial.lang]}
      action={inspectGroup}
      active={dial.group === group}
      angle={angle}
      kind="group"
    >
      {children}
    </Target>
  );
}
