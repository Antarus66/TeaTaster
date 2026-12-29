import { useId } from 'react';
import { Radial, Target, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  type GroupPosition,
  positions,
  rotate,
  subdivide,
  hasPick,
} from '@stories/MinimalistPrototype/model';
import { Face, FamilyTarget } from '@stories/MinimalistPrototype/Elements';
import { Badge, Aroma, HeaderBand } from '@stories/MinimalistPrototype/color/Common';
import { useTones } from '@stories/MinimalistPrototype/color/tones';
import s from '@stories/MinimalistPrototype/color/Color.module.css';

type Style = 'chroma' | 'ripple' | 'glaze' | 'dusk';
type Slice = Drawing & { position: Position; style: Style; gradient: string };
const layout = positions('notes');

function GroupBand({
  chart,
  position,
  part,
  style,
  i,
}: Omit<Slice, 'gradient'> & { part: GroupPosition; i: number }) {
  const { tone, deep, silk, charcoal } = useTones();
  const { family } = position;
  const { group, span, angle } = part;
  const chosen = chart.picks.includes(group.name);
  const ripple = style === 'ripple';
  const select = () => {
    chart.open(family, group);
    chart.pick(group.name);
  };
  const depth = style === 'chroma' ? 0.73 : ripple ? 0.53 : 0.84;
  const fill = tone(family, depth - (i % 2) * 0.13);
  return (
    <Target
      name={group.name[chart.lang]}
      kind="group"
      angle={angle}
      active={chosen}
      action={select}
    >
      <path
        d={sector(span - 0.29, 99, ripple ? 222 : 241, 1)}
        fill={chosen ? deep(family) : fill}
      />
      <g fill={chosen ? silk : charcoal}>
        <Radial
          label={group.name[chart.lang]}
          radius={ripple ? 161 : 170}
          size={14}
          max={ripple ? 107 : 127}
          angle={angle}
          weight={chosen ? 700 : 500}
        />
      </g>
    </Target>
  );
}

function Wedge({ chart, position, style, gradient }: Slice) {
  const { pigment, tone, deep } = useTones();
  const { family, span, angle } = position;
  const ripple = style === 'ripple';
  const night = style === 'dusk';
  const glaze = style === 'glaze';
  const from = ripple ? 294 : glaze ? 224 : 243;
  const to = ripple ? 488 : 414;
  const groups = subdivide(position).map((part, i) => {
    const tint = night
      ? deep(family)
      : glaze
        ? 'url(#' + gradient + ')'
        : tone(family, (ripple ? 0.54 : 0.41) + (i % 2) * 0.11);
    const notes = part.leaves.map((note) => (
      <Aroma
        key={note.name[0]}
        note={note}
        chart={chart}
        position={position}
        shade={tint}
        from={from}
        to={to}
        edge={ripple || night}
        night={night}
        size={ripple ? 16.5 : 15}
        space={style === 'chroma' ? 0.14 : 0}
      />
    ));
    return (
      <g key={part.group.name[0]}>
        {!glaze && <GroupBand chart={chart} part={part} position={position} i={i} style={style} />}
        {notes}
        {glaze && (
          <path
            d={sector(part.span - 0.7, 207, 220, 4)}
            transform={rotate(part.angle)}
            fill={pigment(family)}
            pointerEvents="none"
          />
        )}
      </g>
    );
  });
  return (
    <g>
      {glaze && (
        <defs>
          <radialGradient id={gradient} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={to}>
            <stop offset=".54" stopColor={tone(family, 0.19)} />
            <stop offset="1" stopColor={tone(family, 0.72)} />
          </radialGradient>
        </defs>
      )}
      <path
        d={sector(span, from, to, 0)}
        transform={rotate(angle)}
        fill={night ? deep(family) : tone(family, 0.26)}
        pointerEvents="none"
      />
      {groups}
      {ripple && (
        <path
          d={sector(span - 0.36, 478, 488, 0)}
          transform={rotate(angle)}
          fill={pigment(family)}
          pointerEvents="none"
        />
      )}
      <HeaderBand
        chart={chart}
        position={position}
        from={ripple ? 226 : 418}
        to={ripple ? 290 : 488}
        reverse={ripple || glaze}
        round={glaze ? 13 : 0}
      />
    </g>
  );
}

function Compact({ chart, position, style }: Omit<Slice, 'gradient'>) {
  const { pigment, tone, deep, silk, charcoal } = useTones();
  const { family, angle, span } = position;
  const active = chart.family === family;
  const reverse = style === 'dusk' || style === 'ripple';
  const glaze = style === 'glaze';
  const parts = subdivide(position).map((g) => {
    const notes = g.leaves.map((n) => {
      const selected = chart.picks.includes(n.name);
      return (
        <path
          key={n.name[0]}
          transform={rotate(n.angle - angle)}
          d={sector(n.span - 0.34, 431, 487, 2)}
          fill={
            selected
              ? reverse
                ? charcoal
                : silk
              : reverse || style === 'chroma'
                ? pigment(family)
                : deep(family)
          }
        />
      );
    });
    return (
      <g key={g.group.name[0]}>
        <path
          d={sector(g.span - 0.55, 105, 167, 2)}
          fill={tone(family, 0.49)}
          transform={rotate(g.angle - angle)}
        />
        {notes}
      </g>
    );
  });
  return (
    <FamilyTarget position={position} chart={chart} from={101} to={490}>
      <path
        d={sector(span - 0.52, 171, 425, glaze ? 14 : 1)}
        fill={reverse ? deep(family) : tone(family, glaze ? 0.62 : 0.87)}
      />
      {parts}
      <g fill={reverse ? silk : charcoal}>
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

export function GlazeCenter({ chart }: Drawing) {
  const { tone, deep, silk, charcoal } = useTones();
  const { family, lang, group } = chart;
  const title = group.name[lang].toUpperCase();
  const rows = group.notes.map((note, i) => {
    const y = (i - (group.notes.length - 1) / 2) * (group.notes.length > 4 ? 41 : 51) + 23;
    const text = note[lang];
    const active = chart.picks.includes(note);
    const choose = () => chart.pick(note);
    const width = Math.abs(y) > 104 ? 232 : 289;
    return (
      <g key={note[0]} transform={'translate(0 ' + y + ')'}>
        <Target kind="detail" active={active} action={choose} name={text} angle={0}>
          <rect
            x={-width / 2}
            y="-20"
            width={width}
            height="40"
            rx="20"
            fill={active ? deep(family) : 'transparent'}
          />
          <text
            fontSize={26}
            textAnchor="middle"
            dominantBaseline="central"
            fill={active ? silk : charcoal}
            textLength={text.length * 15 > width - 27 ? width - 27 : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {text}
          </text>
        </Target>
      </g>
    );
  });
  return (
    <g>
      <circle r={201} fill={tone(family, 0.22)} />
      <text
        fill={deep(family)}
        fontWeight={650}
        y={-group.notes.length * 17 - 54}
        textAnchor="middle"
        fontSize="19"
        textLength={title.length > 16 ? 199 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {title}
      </text>
      {rows}
    </g>
  );
}

function Spectrum({ chart, style }: Drawing & { style: Style }) {
  const prefix = useId();
  const light = style === 'chroma';
  const wedges = layout.map((position) => (
    <Wedge
      chart={chart}
      key={position.index}
      position={position}
      style={style}
      gradient={prefix + position.index}
    />
  ));
  const compact = layout.map((position) => (
    <Compact key={position.index} chart={chart} position={position} style={style} />
  ));
  return (
    <Face chart={chart}>
      <g className={s.large}>
        {wedges}
        {style === 'glaze' ? <GlazeCenter chart={chart} /> : <Badge chart={chart} light={light} />}
      </g>
      <g className={s.small}>
        {compact}
        <Badge chart={chart} r={98} light={style === 'dusk'} />
      </g>
    </Face>
  );
}
export function Chroma({ chart }: Drawing) {
  return <Spectrum chart={chart} style="chroma" />;
}
export function Ripple({ chart }: Drawing) {
  return <Spectrum chart={chart} style="ripple" />;
}
export function Glaze({ chart }: Drawing) {
  return <Spectrum chart={chart} style="glaze" />;
}
export function Dusk({ chart }: Drawing) {
  return <Spectrum chart={chart} style="dusk" />;
}
