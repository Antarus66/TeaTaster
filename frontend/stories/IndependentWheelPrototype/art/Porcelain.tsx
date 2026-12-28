import { type WheelProps, families, parent } from '@stories/IndependentWheelPrototype/data/edition';
import {
  Curve,
  sector,
  spokenLabel,
  Target,
} from '@stories/IndependentWheelPrototype/art/Segments';
import { Mark } from '@stories/IndependentWheelPrototype/art/Engraving';
import s from '@stories/IndependentWheelPrototype/art/Wheel.module.css';

function Rim({ chart }: { chart: WheelProps }) {
  const { lang, family, picks, open } = chart;
  const tiles = families.map((f, index) => {
    const angle = (index - 2) * 22.5;
    const active = f === family;
    const chosen = picks.some((p) => parent(p) === f);
    const browse = () => open(f);
    return (
      <Target
        key={f.name[0]}
        name={spokenLabel(f.name[lang], f.brief[lang])}
        action={browse}
        angle={angle}
        kind="family"
        active={active}
      >
        <path
          d={sector(21.7, 349, 476, 10)}
          fill="currentColor"
          fillOpacity={active ? 1 : index % 2 ? 0.08 : 0.14}
        />
        <g color={active ? 'var(--tt-color-inverse)' : 'inherit'} fill="currentColor">
          <g transform={`translate(0 -399) rotate(${-angle})`}>
            <Mark index={index} size={65} />
          </g>
          <Curve angle={angle} radius={450} size={25} label={f.brief[lang]} max={147} />
          {chosen && <path d="M0 -354l6 -7 -6 -7 -6 7Z" />}
        </g>
      </Target>
    );
  });
  return <g>{tiles}</g>;
}
function Band({ chart }: { chart: WheelProps }) {
  const { lang, family, group, picks, open } = chart;
  const span = 360 / family.groups.length;
  const bands = family.groups.map((g, index) => {
    const angle = index * span;
    const active = g === group;
    const browse = () => open(family, g);
    const chosen = picks.includes(g.name) || g.notes.some((n) => picks.includes(n));
    return (
      <Target
        key={g.name[0]}
        name={g.name[lang]}
        action={browse}
        active={active}
        kind="group"
        angle={angle}
      >
        <path
          d={sector(span - 2, 252, 330, 38)}
          fill="currentColor"
          fillOpacity={active ? 0.17 : 0.035}
          stroke="currentColor"
          strokeOpacity={active ? 0.78 : 0.25}
          strokeWidth={active ? 2 : 1}
        />
        <Curve
          angle={angle}
          size={26}
          radius={291}
          label={g.name[lang]}
          max={span * 4.8 - 49}
          weight={active ? 650 : 450}
        />
        {chosen && <circle r="5" cy="-265" />}
      </Target>
    );
  });
  return <g className={s.gold}>{bands}</g>;
}

function Well({ chart }: { chart: WheelProps }) {
  const { lang, group, family, picks, pick } = chart;
  const rows = group.notes.map((note, index) => {
    const active = picks.includes(note);
    const choose = () => pick(note);
    const y = (index - (group.notes.length - 1) / 2) * 54 + 17;
    const label = note[lang];
    const width = Math.abs(y) > 126 ? 263 : 336;
    return (
      <g transform={`translate(0 ${y})`} key={note[0]}>
        <Target name={label} action={choose} active={active} angle={0} kind="note">
          <rect
            x={-width / 2}
            y="-25"
            width={width}
            height="50"
            rx="25"
            fill="currentColor"
            fillOpacity={active ? 1 : 0}
          />
          <text
            x="0"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="29"
            textLength={label.length * 16 > width - 40 ? width - 40 : undefined}
            lengthAdjust="spacingAndGlyphs"
            fill={active ? 'var(--tt-color-inverse)' : 'currentColor'}
          >
            {label}
          </text>
        </Target>
      </g>
    );
  });
  return (
    <g>
      <Mark
        index={families.indexOf(family)}
        y={-group.notes.length * 25 - 30}
        size={group.notes.length === 6 ? 47 : 66}
      />
      {rows}
    </g>
  );
}
export function Porcelain({ chart }: { chart: WheelProps }) {
  return (
    <svg
      className={s.art + ' ' + s.porcelain}
      viewBox="-500 -500 1000 1000"
      role="group"
      aria-label={['Aroma wheel', 'Коло ароматів', 'Kolo vůní'][chart.lang]}
    >
      <circle r="490" fill="var(--tt-color-panel)" stroke="currentColor" strokeWidth="3" />
      <g fill="none" stroke="currentColor">
        <circle r="484" />
        <circle r="341" strokeWidth="2" />
        <circle r="239" strokeDasharray="1 9" strokeWidth="5" />
        <circle r="231" />
      </g>
      <Rim chart={chart} />
      <Band chart={chart} />
      <Well chart={chart} />
    </svg>
  );
}
