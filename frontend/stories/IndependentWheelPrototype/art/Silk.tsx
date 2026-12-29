import {
  type Family,
  type Label,
  type WheelProps,
  families,
} from '@stories/IndependentWheelPrototype/data/edition';
import {
  Curve,
  Radial,
  sector,
  spokenLabel,
  Target,
} from '@stories/IndependentWheelPrototype/art/Segments';
import { Sprig } from '@stories/IndependentWheelPrototype/art/Engraving';
import s from '@stories/IndependentWheelPrototype/art/Wheel.module.css';

const step = 360 / 144;
const count = (f: Family) => f.groups.reduce((n, g) => n + g.notes.length, 0);
const before = (i: number) => families.slice(0, i).reduce((n, f) => n + count(f), 0);
const start = -step * (before(2) + count(families[2]) / 2);

function Segment({
  chart,
  node,
  angle,
  span,
  kind,
  action,
  caption,
}: {
  chart: WheelProps;
  node: Label;
  angle: number;
  span: number;
  kind: 'family' | 'group' | 'note';
  action: () => void;
  caption?: string;
}) {
  const active = kind === 'family' ? chart.family.name === node : chart.picks.includes(node);
  const outer = kind === 'family';
  const middle = kind === 'note';
  const from = outer ? 426 : middle ? 238 : 107;
  const to = outer ? 481 : middle ? 423 : 235;
  const label = caption ?? node[chart.lang];
  const paint = outer ? 0.59 : middle ? 0.19 : 0.36;
  const text = outer ? (
    <Curve angle={angle} radius={454} size={21} weight={600} label={label} max={span * 7.2 - 10} />
  ) : (
    <Radial
      angle={angle}
      radius={middle ? 332 : 172}
      size={middle ? 15 : 13.6}
      label={label}
      max={middle ? 167 : 114}
      weight={active ? 700 : middle ? 450 : 600}
    />
  );
  return (
    <Target
      name={spokenLabel(node[chart.lang], caption)}
      action={action}
      active={active}
      angle={angle}
      kind={kind}
    >
      <path
        d={sector(
          span - (outer ? 0.65 : middle ? 0.17 : 0.42),
          from,
          to,
          outer ? 9 : middle ? 1.5 : 3,
        )}
        fill={active ? 'var(--tt-color-green)' : 'currentColor'}
        fillOpacity={active ? 1 : paint}
      />
      <g fill={active ? 'var(--tt-color-on-green)' : 'var(--tt-color-ink)'}>{text}</g>
    </Target>
  );
}
function Slice({ index, chart }: { index: number; chart: WheelProps }) {
  const f = families[index];
  const first = start + before(index) * step;
  const span = step * count(f);
  const mid = first + span / 2;
  const inspect = () => chart.open(f);
  const content = f.groups.map((group, i) => {
    const previous = f.groups.slice(0, i).flatMap((g) => g.notes).length;
    const offset = first + step * previous;
    const width = step * group.notes.length;
    const pickGroup = () => {
      chart.open(f, group);
      chart.pick(group.name);
    };
    const leaves = group.notes.map((note, j) => {
      const select = () => {
        chart.open(f, group);
        chart.pick(note);
      };
      return (
        <Segment
          key={note[0]}
          kind="note"
          chart={chart}
          node={note}
          angle={offset + step * (j + 0.5)}
          span={step}
          action={select}
        />
      );
    });
    return (
      <g key={group.name[0]}>
        <Segment
          kind="group"
          chart={chart}
          node={group.name}
          angle={offset + width / 2}
          span={width}
          action={pickGroup}
        />
        {leaves}
      </g>
    );
  });
  return (
    <g style={{ color: f.color }}>
      {content}
      <Segment
        kind="family"
        chart={chart}
        node={f.name}
        caption={f.brief[chart.lang]}
        angle={mid}
        span={span}
        action={inspect}
      />
      <path fill="currentColor" d={sector(span - 0.8, 487, 491)} transform={`rotate(${mid})`} />
    </g>
  );
}
// At phone size the 144 ticks remain, but the whole family is one tap target.
function Fan({ index, chart }: { index: number; chart: WheelProps }) {
  const f = families[index];
  const span = count(f) * step;
  const mid = start + before(index) * step + span / 2;
  const active = f === chart.family;
  const browse = () => chart.open(f);
  const ticks = f.groups
    .flatMap((group) => group.notes)
    .map((note, i) => {
      const selected = chart.picks.includes(note);
      const angle = (i + 0.5) * step - span / 2;
      return (
        <path
          key={note[0]}
          transform={'rotate(' + angle + ')'}
          d={sector(step - 0.45, 429, 481, 4)}
          fill={selected ? 'var(--tt-color-green)' : f.color}
          fillOpacity={selected ? 1 : 0.72}
        />
      );
    });
  return (
    <Target
      name={spokenLabel(f.name[chart.lang], f.brief[chart.lang])}
      action={browse}
      angle={mid}
      active={active}
      kind="family"
    >
      <path
        d={sector(span - 0.68, 108, 421, 10)}
        fill={active ? 'var(--tt-color-green)' : f.color}
        fillOpacity={active ? 1 : 0.37}
      />
      {ticks}
      <g fill={active ? 'var(--tt-color-on-green)' : 'var(--tt-color-ink)'}>
        <Radial
          angle={mid}
          radius={284}
          size={34}
          max={243}
          label={f.brief[chart.lang]}
          weight={active ? 650 : 500}
        />
      </g>
    </Target>
  );
}
export function Silk({ chart }: { chart: WheelProps }) {
  const fans = families.map((f, i) => <Fan key={f.name[0]} index={i} chart={chart} />);
  const sectors = families.map((f, i) => <Slice key={f.name[0]} index={i} chart={chart} />);
  return (
    <svg
      className={s.art}
      viewBox="-500 -500 1000 1000"
      role="group"
      aria-label={['Aroma wheel', 'Коло ароматів', 'Kolo vůní'][chart.lang]}
    >
      <g className={s.full}>{sectors}</g>
      <g className={s.fan}>{fans}</g>
      <g className={s.seal}>
        <circle r="94" fill="none" stroke="currentColor" strokeOpacity=".4" />
        <g transform="translate(0 -14) scale(.93)">
          <Sprig />
        </g>
        <text y="53" fontSize="18" letterSpacing="3" textAnchor="middle">
          {['AROMA', 'АРОМАТ', 'VŮNĚ'][chart.lang]}
        </text>
      </g>
    </svg>
  );
}
