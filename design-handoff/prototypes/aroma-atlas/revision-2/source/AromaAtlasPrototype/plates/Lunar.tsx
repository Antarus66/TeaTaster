import { useId } from 'react';
import {
  Caption,
  type Chart,
  Frame,
  Group,
  indigo,
  Line,
  paper,
  polar,
  Rows,
  sector,
  series,
} from '@stories/AromaAtlasPrototype/Common';
import { River } from '@stories/AromaAtlasPrototype/Illustrations';

function Moon({ phase }: { phase: number }) {
  const shadow = Math.cos((phase * Math.PI) / 6) * 30;
  const outside = phase < 6 ? 1 : 0;
  const inside = shadow > 0 ? 1 - outside : outside;
  return (
    <g>
      <circle r="32" fill={indigo} />
      <path
        d={`M0-30A30 30 0 0 ${outside} 0 30A${Math.abs(shadow)} 30 0 0 ${inside} 0-30`}
        fill={paper}
      />
      <circle r="37" fill="none" stroke={indigo} />
    </g>
  );
}

export function Lunar(chart: Chart) {
  const clip = useId();
  const f = chart.active;
  const months = chart.families.map((family) => {
    const angle = family.id * 30;
    const [x, y] = polar(angle, 390 + chart.open * 10);
    const pts = family.notes.map((note, i) =>
      polar((i - 4.5) * 3, 307 + 22 * Math.sin(i * 1.62 + family.id)),
    );
    return (
      <Group key={family.id} family={family} chart={chart}>
        <g transform={`rotate(${angle})`}>
          <path
            d={sector(264, 471, 14.7)}
            fill={family.wash}
            fillOpacity={family === f ? 0.5 : 0.21}
          />
          <path d="M-44 -390H-86 M44-390H86" stroke={family.ink} />
          <g opacity={1 - chart.open}>
            <polyline points={pts.join(' ')} fill="none" stroke={family.ink} strokeWidth={1.6} />
          </g>
        </g>
        <g transform={`translate(${x} ${y})`}>
          <Moon phase={family.id} />
        </g>
        <Caption name={family.name} angle={angle} r={452} size={24} width={198} />
      </Group>
    );
  });
  const ticks = series(120).map((i) => (
    <path
      key={i}
      transform={`rotate(${i * 3})`}
      d={i % 10 === 5 ? 'M0-475v18' : 'M0-475v6'}
      stroke={indigo}
    />
  ));

  return (
    <>
      <Frame color={indigo} />
      {months}
      {ticks}
      <g opacity={1 - chart.open}>
        <defs>
          <clipPath id={clip}>
            <circle r="253" />
          </clipPath>
        </defs>
        <circle r="256" fill="none" stroke={indigo} strokeWidth={3} />
        <g transform="translate(0 -164)">
          <Line label={f.name.toUpperCase()} width={245} size={33} />
        </g>
        <path d="M-162 -127H162M0-108V78" stroke={indigo} />
        <Rows chart={chart} family={f} x={-110} y={-97} gap={43} width={208} size={24} split />
        <g clipPath={`url(#${clip})`}>
          <g transform="translate(0 179)">
            <River width={427} />
          </g>
        </g>
      </g>
    </>
  );
}
