import { useId } from 'react';
import {
  Caption,
  type Chart,
  Choice,
  Frame,
  gilt,
  Group,
  Line,
  paper,
  sector,
  series,
} from '@stories/AromaAtlasPrototype/Common';
import { Motif, River } from '@stories/AromaAtlasPrototype/Illustrations';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

export function Crown(chart: Chart) {
  const clip = useId();
  const ribs = chart.families.map((f) => {
    const angle = f.id * 30;
    const slips = f.notes.map((n, j) => {
      const offset = (j - 4.5) * 3;
      const flip = Math.sin(((angle + offset) * Math.PI) / 180) < 0;
      return (
        <Choice key={n.id} note={n} chart={chart} family={f} transform={`rotate(${offset})`}>
          <path
            d={sector(230, 420, 1.35)}
            fill={f.wash}
            fillOpacity={j % 2 ? 0.51 : 0.32}
            stroke={f.ink}
            strokeWidth=".75"
          />
          <path d={sector(228, 420, 1.495)} className={s.hit} />
          <g transform={`translate(0 -326) rotate(${flip ? 90 : -90})`}>
            <Line label={n.label} size={14.6} width={160} />
          </g>
        </Choice>
      );
    });
    return (
      <g key={f.id}>
        <Group chart={chart} family={f}>
          <g transform={`rotate(${angle})`}>
            <path
              d={sector(420, 470, 14.7)}
              fill={f.wash}
              fillOpacity={f === chart.active ? 0.86 : 0.55}
              stroke={f.ink}
              strokeWidth={f === chart.active ? 3 : 1.2}
            />
            <g transform={`translate(0 -394) rotate(${-angle})`} opacity={chart.open}>
              <Motif id={f.motif} size={43} ink={f.ink} />
            </g>
          </g>
          <Caption name={f.name} r={445} angle={angle} size={24} width={193} />
        </Group>
        <g transform={`rotate(${angle})`} opacity={1 - chart.open}>
          {slips}
        </g>
      </g>
    );
  });
  const knots = series(12).map((i) => (
    <g key={i} transform={`rotate(${i * 30 + 15}) translate(0 -220)`} stroke={gilt}>
      <path d="M-8-7L8 7M-8 7L8-7" strokeWidth="3" />
    </g>
  ));
  return (
    <>
      <Frame />
      {ribs}
      <g opacity={1 - chart.open}>
        <defs>
          <clipPath id={clip}>
            <circle r="212" />
          </clipPath>
        </defs>
        <circle r="220" fill={paper} stroke={gilt} strokeWidth="2" />
        <circle r="213" fill="none" stroke={gilt} strokeWidth="1.5" />
        {knots}
        <g clipPath={`url(#${clip})`}>
          <River width={800} />
        </g>
      </g>
    </>
  );
}
