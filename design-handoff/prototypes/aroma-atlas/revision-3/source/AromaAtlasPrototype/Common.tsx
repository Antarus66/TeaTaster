import type { KeyboardEvent, ReactNode } from 'react';
import { ArcLabel } from '@/design-system';
import type { Family, Note } from '@stories/AromaAtlasPrototype/atlas';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

export type Chart = {
  open: number;
  families: Family[];
  active: Family;
  picks: string[];
  inspect: (id: number) => void;
  choose: (note: Note, family: Family) => void;
};

export const indigo = '#355765';
export const paper = 'var(--tt-color-paper)';
export const soot = 'var(--tt-wheel-ink)';
export const seal = 'var(--tt-color-error)';
export const gilt = 'var(--tt-color-star)';
export const rad = Math.PI / 180;
export const series = (length: number) => Array.from({ length }, (_, i) => i);

export function polar(angle: number, r: number) {
  return [r * Math.sin(angle * rad), -r * Math.cos(angle * rad)];
}

export function arc(r: number, from: number, to: number) {
  return (
    'M' +
    polar(from, r) +
    ' A' +
    [r, r, 0, Math.abs(to - from) > 180 ? 1 : 0, to > from ? 1 : 0, ...polar(to, r)]
  );
}

export function sector(r: number, outer: number, half: number) {
  return (
    arc(outer, -half, half) +
    ' L' +
    polar(half, r) +
    ' A' +
    [r, r, 0, half > 90 ? 1 : 0, 0, ...polar(-half, r)] +
    'Z'
  );
}

type TargetProps = {
  action: () => void;
  label: string;
  pressed: boolean;
  children: ReactNode;
  kind: 'family' | 'note';
  id: string;
  transform?: string;
};

function Target(p: TargetProps) {
  function key(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();

      if (!event.repeat) p.action();
    }
  }

  return (
    <g
      transform={p.transform}
      role="button"
      aria-label={p.label}
      aria-pressed={p.pressed}
      data-mode={p.kind}
      data-key={p.id}
      className={s.target}
      tabIndex={0}
      onKeyDown={key}
      onClick={p.action}
    >
      {p.children}
    </g>
  );
}

type FamilyProps = {
  chart: Chart;
  family: Family;
  children: ReactNode;
  transform?: string;
};

export function Group({ chart, family, children, transform }: FamilyProps) {
  const inspect = () => chart.inspect(family.id);

  return (
    <Target
      label={family.name}
      id={String(family.id)}
      kind="family"
      transform={transform}
      pressed={chart.active.id === family.id}
      action={inspect}
    >
      {children}
    </Target>
  );
}

type ChoiceProps = FamilyProps & { note: Note };

export function Choice({ chart, family, note, children, transform }: ChoiceProps) {
  const select = () => chart.choose(note, family);

  return (
    <Target
      label={note.label}
      id={note.id}
      kind="note"
      transform={transform}
      pressed={chart.picks.includes(note.id)}
      action={select}
    >
      {children}
    </Target>
  );
}

export function Caption({
  name,
  angle,
  r,
  size = 27,
  width = 180,
}: {
  name: string;
  angle: number;
  r: number;
  size?: number;
  width?: number;
}) {
  const label = name.toUpperCase();

  return (
    <ArcLabel
      label={label}
      radius={r}
      rotation={angle}
      reverse={Math.cos(angle * rad) < -0.01}
      length={Math.min(label.length * size * 0.68, width)}
      size={size}
      weight={400}
    />
  );
}

export function Line({ label, width, size = 22 }: { label: string; width: number; size?: number }) {
  const estimate = label.length * size * 0.64;

  return (
    <text
      dominantBaseline="central"
      textAnchor="middle"
      fontSize={size}
      textLength={estimate > width ? width : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
}

type ListProps = {
  chart: Chart;
  family: Family;
  x: number;
  y: number;
  gap: number;
  width: number;
  size: number;
  split?: boolean;
};

export function Rows({ chart, family, x, y, gap, width, size, split }: ListProps) {
  const rows = family.notes.map((note, index) => {
    const offset = split && index >= 5 ? -x : x;
    const dy = y + gap * (split ? index % 5 : index);

    return (
      <Choice
        key={note.id}
        family={family}
        chart={chart}
        note={note}
        transform={`translate(${offset} ${dy})`}
      >
        <rect
          x={-width / 2}
          y={-gap / 2}
          width={width}
          height={gap}
          rx={gap / 2}
          className={s.hit}
        />
        <Line label={note.label} width={width - 8} size={size} />
      </Choice>
    );
  });

  return <g>{rows}</g>;
}

// Little vermilion lozenges tally the selected notes when a family closes.
export function Tally({
  chart,
  family,
  radius = 5,
}: {
  chart: Chart;
  family: Family;
  radius?: number;
}) {
  const count = family.notes.filter((n) => chart.picks.includes(n.id)).length;
  const marks = series(count).map((i) => (
    <rect
      key={i}
      x={-radius}
      y={-radius}
      width={2 * radius}
      height={2 * radius}
      transform={`translate(${(i - (count - 1) / 2) * radius * 3.6} 0) rotate(45)`}
      fill={seal}
      stroke={paper}
      strokeWidth={1.5}
    />
  ));

  return (
    <g aria-hidden="true" pointerEvents="none">
      {marks}
    </g>
  );
}

export function Frame({ radius = 483, color = gilt }: { radius?: number; color?: string }) {
  const seeds = series(12).map((i) => (
    <g key={i} transform={`rotate(${i * 30 + 15}) translate(0 -${radius})`}>
      <path d="M-16 0 Q-6 -1 0 -7 Q6 -1 16 0 Q6 1 0 7 Q-6 1 -16 0" fill={paper} />
      <circle r="2" fill={color} />
    </g>
  ));

  return (
    <g fill="none" stroke={color} strokeWidth="1.25" pointerEvents="none" opacity=".8">
      <circle r={radius - 6} strokeWidth=".75" />
      <circle r={radius} />
      {seeds}
    </g>
  );
}
