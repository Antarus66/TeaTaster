import { useState } from 'react';
import type { Label } from '@stories/IndependentWheelPrototype/data/edition';
import { Radial, Target, sector } from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  ink,
  sheet,
  positions,
  rotate,
  subdivide,
  hasPick,
} from '@stories/MinimalistPrototype/model';
import { Face, FamilyTarget, Line, Rule, TextRow } from '@stories/MinimalistPrototype/Elements';
import s from '@stories/MinimalistPrototype/Minimal.module.css';

function Center({ chart, inverse = false }: Drawing & { inverse?: boolean }) {
  const n = chart.family.groups.length;
  const step = n >= 5 ? 53 : 65;
  const groups = chart.family.groups.map((group, i) => {
    const toggle = () => chart.pick(group.name);
    const y = (i - (n - 1) / 2) * step + 29;
    return (
      <TextRow
        key={group.name[0]}
        chart={chart}
        y={y}
        label={group.name}
        action={toggle}
        tier="group"
        inverse={inverse}
        size={n > 4 ? 27 : 30}
        active={chart.picks.includes(group.name)}
        width={Math.abs(y) > 120 ? 275 : 355}
      />
    );
  });
  const family = chart.family.brief[chart.lang].toUpperCase();
  return (
    <g>
      <text
        fontSize={23}
        letterSpacing="3"
        textAnchor="middle"
        y={(-n * step) / 2 - 13}
        fill={inverse ? sheet : ink}
        fontWeight={600}
      >
        {family}
      </text>
      {groups}
    </g>
  );
}

function Station({ chart, position }: Drawing & { position: Position }) {
  const { family, angle, span } = position;
  const chosen = family === chart.family;
  const marks = subdivide(position)
    .flatMap((g) => g.leaves)
    .map((n) => {
      const selected = chart.picks.includes(n.name);
      return (
        <circle
          key={n.name[0]}
          transform={rotate((n.angle - angle) * 0.86)}
          cy={selected ? -335 : -323}
          r={selected ? 6.5 : Math.min(3.6, n.span * 1.78)}
          fill={selected || chosen ? ink : 'var(--tt-color-control-line)'}
        />
      );
    });
  const name = family.brief[chart.lang];
  const length = name.length > 8 ? 121 : undefined;
  return (
    <FamilyTarget position={position} chart={chart} from={270} to={490}>
      <g transform={'translate(0 -409)' + ' ' + rotate(-angle)}>
        <text
          fontSize="28"
          fill={ink}
          textAnchor="middle"
          dominantBaseline="central"
          textLength={length}
          lengthAdjust="spacingAndGlyphs"
          fontWeight={chosen ? 700 : 400}
        >
          {name}
        </text>
      </g>
      {marks}
      {chosen && <path d={sector(span - 2, 288, 295, 0)} fill={ink} />}
    </FamilyTarget>
  );
}
export function Dots({ chart }: Drawing) {
  const stations = positions('equal').map((position) => (
    <Station key={position.index} position={position} chart={chart} />
  ));
  return (
    <Face chart={chart}>
      {stations}
      <Rule r={291} opacity={0.55} />
      <Center chart={chart} />
    </Face>
  );
}

export function Spokes({ chart }: Drawing) {
  const [hint, inspect] = useState<Label>();
  const reset = () => inspect(undefined);
  const bands = positions('notes').map((position) => {
    const { family, index, angle, span } = position;
    const chosen = family === chart.family;
    const marks = subdivide(position)
      .flatMap((g) => g.leaves)
      .map((n) => {
        const selected = chart.picks.includes(n.name);
        const show = () => inspect(n.name);
        const toggle = () => {
          chart.open(family, n.group);
          chart.pick(n.name);
        };
        return (
          <g
            key={n.name[0]}
            onPointerEnter={show}
            onPointerLeave={reset}
            onFocus={show}
            onBlur={reset}
          >
            <Target
              name={n.name[chart.lang]}
              angle={n.angle}
              kind="note"
              active={selected}
              action={toggle}
            >
              <path d={sector(n.span, 345, 487, 0)} fill="transparent" />
              <g color={selected ? ink : family.color}>
                <Line
                  from={selected ? 340 : 360}
                  to={selected || hint === n.name ? 490 : 469}
                  weight={selected ? 8 : hint === n.name ? 7 : 3.5}
                  opacity={chosen || selected || hint === n.name ? 1 : 0.74}
                />
              </g>
            </Target>
          </g>
        );
      });
    return (
      <g key={index}>
        {marks}
        <FamilyTarget position={position} chart={chart} from={104} to={344}>
          <Radial
            label={family.brief[chart.lang]}
            angle={angle}
            radius={230}
            size={30}
            max={190}
            weight={chosen ? 700 : 400}
          />
          <Line from={315} to={344} angle={-span / 2} opacity={0.6} />
          {chosen && <path d={sector(span - 2, 108, 115, 0)} fill={family.color} />}
        </FamilyTarget>
      </g>
    );
  });
  const label = hint?.[chart.lang] ?? chart.family.brief[chart.lang];
  return (
    <Face chart={chart}>
      {bands}
      <Rule r={108} opacity={0.45} />
      <text
        x="0"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="26"
        textLength={label.length > 11 ? 174 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {label}
      </text>
    </Face>
  );
}

export function Ink({ chart }: Drawing) {
  const rim = positions('equal').map((position) => {
    const { family, index, angle, span } = position;
    const active = family === chart.family;
    return (
      <FamilyTarget key={index} chart={chart} position={position} from={242} to={485}>
        <g fill={active ? ink : sheet}>
          {active && <path d={sector(span, 242, 485, 0)} fill={sheet} />}
          <Radial
            label={family.brief[chart.lang].toUpperCase()}
            angle={angle}
            radius={363}
            size={26}
            max={178}
            weight={active ? 650 : 400}
          />
          {hasPick(chart, family) && <circle cy="-264" r="6" />}
        </g>
        <Line from={423} to={484} angle={span / 2} weight={1.5} opacity={0.68} />
      </FamilyTarget>
    );
  });
  return (
    <Face chart={chart}>
      <g color={sheet} className={s.negative}>
        <circle r={485} fill={ink} />
        {rim}
        <Rule r={242} opacity={0.66} />
        <Center chart={chart} inverse />
      </g>
    </Face>
  );
}
