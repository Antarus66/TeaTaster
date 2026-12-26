import { useId } from 'react';
import {
  type Chart,
  Frame,
  gilt,
  Group,
  Line,
  paper,
  Rows,
} from '@stories/AromaAtlasPrototype/Common';
import { Motif, River } from '@stories/AromaAtlasPrototype/Illustrations';

export function Slips(chart: Chart) {
  const clip = useId();
  const slips = chart.families.map((f) => {
    const lower = f.id >= 6;
    const column = lower ? 11 - f.id : f.id;
    const x = (column - 2.5) * 138;
    const edge = Math.abs(x) > 300;
    const mid = Math.abs(x) > 150;
    const inner = edge ? 48 : mid ? 110 : 139;
    const step = edge ? 23 : mid ? 29 : 33;
    const start = lower ? inner + 26 : -(inner + step * 6 + 26);
    const top = lower ? inner : -480;
    const active = chart.active === f;
    const illustrationY = (lower ? 1 : -1) * (inner + step * 6 + (edge ? 79 : mid ? 79 : 85));

    return (
      <g key={f.id} transform={`translate(${x} 0)`}>
        <Group family={f} chart={chart}>
          <rect x="-66" y={top} width="132" height={480 - inner} fill={paper} />
          <rect
            x="-66"
            y={top}
            width="132"
            height={480 - inner}
            rx="6"
            fill={f.wash}
            fillOpacity={active ? 0.7 : 0.32}
            stroke={f.ink}
            strokeWidth={active ? 3 : 1.3}
          />
          <path
            d={`M-59 ${top + 5}v${470 - inner}M59 ${top + 5}v${470 - inner}`}
            stroke={f.ink}
            opacity=".5"
          />
          <path d={`M-65 ${start - 19}h130v38h-130Z`} fill={f.wash} opacity=".85" />
          <g transform={`translate(0 ${start})`}>
            <Line label={f.name.toUpperCase()} width={116} size={24} />
          </g>
          <g transform={`translate(0 ${illustrationY})`}>
            <Motif id={f.id} size={edge ? 40 : 54} ink={f.ink} />
          </g>
        </Group>
        <g transform={`translate(0 ${(lower ? 1 : -1) * (inner - 17)})`} fill={f.ink}>
          <rect x="-17" y="-13" width="34" height="26" rx="12" fill={paper} />
          <path d="M-46 0H-19M19 0H46" stroke={f.ink} />
          <Line label={String(f.id + 1).padStart(2, '0')} size={18} width={24} />
        </g>

        <Rows
          family={f}
          chart={chart}
          x={0}
          y={start + 25 + step / 2}
          gap={step}
          size={edge ? 20 : 21}
          width={115}
        />
      </g>
    );
  });

  return (
    <>
      <defs>
        <clipPath id={clip}>
          <circle r="469" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g transform="translate(0 6) scale(1 .61)">
          <River width={900} aspect={1 / 0.61} />
        </g>
        {slips}
      </g>
      <Frame />
      <circle fill="none" r="469" stroke={gilt} strokeWidth="2" />
    </>
  );
}
