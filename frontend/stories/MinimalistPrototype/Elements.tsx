import type { ReactNode } from 'react';
import type { WheelProps, Label } from '@stories/IndependentWheelPrototype/data/edition';
import {
  Curve,
  Radial,
  Target,
  sector,
  spokenLabel,
} from '@stories/IndependentWheelPrototype/art/Segments';
import {
  type Drawing,
  type Position,
  type Note,
  arcLength,
  hasPick,
  ink,
  green,
  sheet,
  rotate,
} from '@stories/MinimalistPrototype/model';
import s from '@stories/MinimalistPrototype/Minimal.module.css';

export function Face({ chart, children }: { chart: WheelProps; children: ReactNode }) {
  return (
    <svg
      className={s.art}
      viewBox="-500 -500 1000 1000"
      role="group"
      aria-label={['Aroma wheel', 'Коло ароматів', 'Kolo vůní'][chart.lang]}
    >
      {children}
    </svg>
  );
}

export function Rule({
  r,
  weight = 1,
  opacity = 0.45,
}: {
  r: number;
  weight?: number;
  opacity?: number;
}) {
  return (
    <circle
      r={r}
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      opacity={opacity}
      pointerEvents="none"
    />
  );
}

export function Line({
  from,
  to,
  angle = 0,
  weight = 1,
  opacity = 0.45,
}: {
  from: number;
  to: number;
  angle?: number;
  weight?: number;
  opacity?: number;
}) {
  return (
    <path
      transform={rotate(angle)}
      d={'M0 ' + -from + 'V' + -to}
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      opacity={opacity}
      pointerEvents="none"
    />
  );
}

type FamilyTargetProps = Drawing & {
  position: Position;
  from: number;
  to: number;
  children: ReactNode;
};
export function FamilyTarget({ chart, position, from, to, children }: FamilyTargetProps) {
  const { family, angle, span } = position;
  const open = () => chart.open(family);
  const name = spokenLabel(family.name[chart.lang], family.brief[chart.lang]);
  return (
    <Target
      name={name}
      action={open}
      active={!chart.overview?.visible && family === chart.family}
      kind="family"
      angle={angle}
    >
      <path d={sector(span, from, to, 0)} fill="transparent" />
      {children}
    </Target>
  );
}

export function Ring({
  chart,
  position,
  radius,
  from,
  to,
  size = 22,
  style = 'line',
}: Drawing & {
  position: Position;
  radius: number;
  from: number;
  to: number;
  size?: number;
  style?: 'line' | 'solid' | 'plain' | 'rim' | 'wash';
}) {
  const { family, angle, span } = position;
  const active = family === chart.family;
  const block = active && style === 'solid';
  const label = family.brief[chart.lang].toUpperCase();
  const color = style === 'rim' || style === 'wash' ? family.color : ink;
  return (
    <FamilyTarget chart={chart} position={position} from={from} to={to}>
      {block && <path d={sector(span - 0.2, from, to, 0)} fill={ink} />}
      {style === 'wash' && (
        <path d={sector(span - 0.25, from, to, 0)} fill={color} opacity={active ? 0.55 : 0.24} />
      )}
      {style === 'rim' && (
        <path d={sector(span - 0.55, to - (active ? 13 : 5), to, 0)} fill={color} />
      )}
      {active && style !== 'solid' && style !== 'rim' && (
        <path d={sector(span - 1.6, to - 5, to, 0)} fill={ink} />
      )}
      <g fill={block ? sheet : ink}>
        <Curve
          angle={angle}
          radius={radius}
          size={size}
          label={label}
          max={arcLength(span, radius) - (style === 'plain' ? 4 : 12)}
          weight={active ? 650 : 400}
        />
        {hasPick(chart, family) && <circle cy={-from - 8} r="3.5" />}
      </g>
    </FamilyTarget>
  );
}

export function Leaf({
  chart,
  position,
  note,
  from,
  to,
  size = 16,
  mode = 'rule',
}: Drawing & {
  position: Position;
  note: Note;
  from: number;
  to: number;
  size?: number;
  mode?: 'rule' | 'wash' | 'text' | 'focus';
}) {
  const { family } = position;
  const { group, name, angle, span } = note;
  const active = chart.picks.includes(name);
  const toggle = () => {
    chart.open(family, group);
    chart.pick(name);
  };
  const color = mode === 'wash' || mode === 'focus' ? family.color : 'transparent';
  const block = mode !== 'text' && active;
  const text = name[chart.lang];
  const flip = Math.sin((angle * Math.PI) / 180) < 0;
  const limit = to - from - 28;
  const fitted = text.length * size * 0.57 > limit ? limit : undefined;
  return (
    <Target name={text} angle={angle} action={toggle} active={active} kind="note">
      <path
        d={sector(span, from, to, 0)}
        fill={block ? (mode === 'rule' ? ink : green) : color}
        fillOpacity={block ? 1 : mode === 'wash' ? 0.22 : 0.14}
      />
      {mode === 'text' && active && <circle cy={-to + 7} r="5" fill={family.color} />}
      <g fill={block ? sheet : ink}>
        {mode === 'text' ? (
          <text
            transform={'translate(0 ' + (21 - to) + ') ' + rotate(flip ? 90 : -90)}
            textAnchor={flip ? 'start' : 'end'}
            dominantBaseline="central"
            textLength={fitted}
            lengthAdjust="spacingAndGlyphs"
            fontSize={size}
            fontWeight={active ? 700 : 450}
          >
            {text}
          </text>
        ) : (
          <Radial
            label={text}
            radius={(from + to) / 2}
            size={size}
            max={to - from - 22}
            angle={angle}
            weight={active ? 700 : 450}
          />
        )}
      </g>
    </Target>
  );
}

export function TextRow({
  chart,
  label,
  y,
  size = 28,
  width = 345,
  action,
  active,
  tier = 'note',
  inverse = false,
}: Drawing & {
  label: Label;
  y: number;
  size?: number;
  width?: number;
  action: () => void;
  active: boolean;
  tier?: string;
  inverse?: boolean;
}) {
  const name = label[chart.lang];
  const length = name.length * size * 0.57 > width - 26 ? width - 26 : undefined;
  const foreground = inverse ? sheet : ink;
  return (
    <g transform={'translate(0 ' + y + ')'}>
      <Target name={name} angle={0} kind={tier} active={active} action={action}>
        <rect
          x={-width / 2}
          y={-size * 0.85}
          width={width}
          height={size * 1.7}
          fill="transparent"
        />
        {active && <circle cx={-width / 2 + 6} r="5" fill={foreground} />}
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={size}
          textLength={length}
          lengthAdjust="spacingAndGlyphs"
          fontWeight={active ? 700 : 400}
          fill={foreground}
        >
          {name}
        </text>
      </Target>
    </g>
  );
}
