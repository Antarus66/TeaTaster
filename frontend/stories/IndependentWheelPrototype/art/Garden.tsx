import { type WheelProps, families, parent } from '@stories/IndependentWheelPrototype/data/edition';
import {
  Curve,
  sector,
  spokenLabel,
  Target,
} from '@stories/IndependentWheelPrototype/art/Segments';
import { Cup, Mark } from '@stories/IndependentWheelPrototype/art/Engraving';
import s from '@stories/IndependentWheelPrototype/art/Wheel.module.css';

const leaf = 'M0 -114 C-43 -192 -74 -320 0 -427 C74 -320 43 -192 0 -114Z';
const ribs =
  'M0 -129V-282 M0 -194Q-17 -208 -27 -241 M0 -194Q17 -208 27 -241 M0 -228Q-17 -240 -34 -276 M0 -228Q17 -240 34 -276 M0 -262Q-17 -274 -32 -307 M0 -262Q17 -274 32 -307';

export function Garden({ chart }: { chart: WheelProps }) {
  const { lang, family, picks, open } = chart;
  const leaves = families.map((f, index) => {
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
        <path d={sector(22.5, 110, 493)} fill="transparent" />
        <g style={{ color: f.color }}>
          <path
            d={leaf}
            fill={active ? 'var(--tt-color-green)' : 'currentColor'}
            fillOpacity={active ? 1 : 0.27}
            stroke={active ? 'var(--tt-color-green)' : 'currentColor'}
            strokeWidth={1.4}
          />
          <path
            fill={active ? 'var(--tt-color-inverse)' : 'currentColor'}
            fillOpacity={active ? 0.11 : 0.32}
            d="M0 -114 C-43 -192 -74 -320 0 -427Z"
          />
          <path d={sector(20.8, 483, 486)} fill="currentColor" />
        </g>
        <g color={active ? 'var(--tt-color-on-green)' : 'var(--tt-color-ink)'}>
          <path d={ribs} fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".53" />
          <g transform={`translate(0 -337) rotate(${-angle})`}>
            <Mark index={index} size={69} />
          </g>
          {chosen && <circle cy="-156" r="7" fill="currentColor" />}
        </g>
        <g fill="var(--tt-color-ink)">
          <Curve
            radius={454}
            angle={angle}
            size={25}
            label={f.brief[lang]}
            max={151}
            weight={active ? 700 : 500}
          />
        </g>
      </Target>
    );
  });
  return (
    <svg
      className={s.art}
      viewBox="-500 -500 1000 1000"
      role="group"
      aria-label={['Aroma families', 'Родини ароматів', 'Rodiny vůní'][lang]}
    >
      {leaves}
      <g className={s.seal}>
        <circle r="104" fill="none" stroke="currentColor" strokeOpacity=".44" />
        <circle r="96" fill="none" stroke="currentColor" strokeOpacity=".28" />
        <g transform="translate(0 -6) scale(.93)">
          <Cup />
        </g>
        <text y={62} fontSize={21} textAnchor="middle">
          {family.brief[lang]}
        </text>
      </g>
    </svg>
  );
}
