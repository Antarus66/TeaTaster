import { useId } from 'react';
import { ArcLabel } from '@/design-system';
import {
  arc,
  type Chart,
  Choice,
  Frame,
  gilt,
  Group,
  polar,
  series,
} from '@stories/AromaAtlasPrototype/Common';
import { River } from '@stories/AromaAtlasPrototype/Illustrations';
import type { Family } from '@stories/AromaAtlasPrototype/atlas';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

// A note follows a curved stream, with the path reversed where the tangent points left.
function stream(offset: number, inner: number, outer: number, reverse = false) {
  const points = series(37).map((i) => {
    const r = inner + ((outer - inner) * i) / 36;
    const bend = (425 - r) / 300;

    return polar(offset + 46 * bend * bend, r);
  });
  return (reverse ? points.reverse() : points).join(' ');
}

function Current({ chart, family }: { chart: Chart; family: Family }) {
  const prefix = useId();
  const angle = family.id * 30;
  const active = chart.active === family;
  const shape =
    'M' +
    stream(-14, 148, 423) +
    ' A423 423 0 0 1 ' +
    polar(14, 423) +
    ' L' +
    stream(14, 148, 423, true) +
    'Z';
  const lines = series(17).map((i) => (
    <polyline
      key={i}
      points={stream(i * 1.6 - 13, 149, 206 + 31 * Math.cos(i * 2))}
      strokeWidth={1 + (i % 3)}
    />
  ));
  const notes = family.notes.map((note, i) => {
    const lane = i * 2.8 - 12.6;
    const pathId = prefix + i;
    const reverse = Math.sin(((angle - 28) * Math.PI) / 180) < 0;
    const length = Math.min(164, note.label.length * 8.15);
    const field =
      'M' + stream(lane - 1.4, 235, 416) + ' L' + stream(lane + 1.4, 235, 416, true) + 'Z';

    return (
      <Choice key={note.id} note={note} family={family} chart={chart}>
        <path d={field} className={s.hit} />
        <defs>
          <path id={pathId} d={'M' + stream(lane, 235, 416, reverse)} />
        </defs>
        <text
          fontSize={14.2}
          textLength={length}
          lengthAdjust="spacingAndGlyphs"
          dominantBaseline="central"
          textAnchor="middle"
        >
          <textPath href={`#${pathId}`} startOffset="50%">
            {note.label}
          </textPath>
        </text>
      </Choice>
    );
  });

  return (
    <g transform={`rotate(${angle})`}>
      <Group chart={chart} family={family}>
        <path d={shape} fill={family.wash} fillOpacity={active ? 0.86 : 0.55} />
        <g fill="none" stroke={family.ink} opacity=".45">
          {lines}
        </g>
        <polyline points={stream(-14, 149, 420)} stroke={family.ink} fill="none" strokeWidth="2" />
        <path d={arc(423, -13, 13)} stroke={family.ink} strokeWidth="4" fill="none" />
        <path
          d={arc(449, -14, 14)}
          stroke={active ? family.wash : 'transparent'}
          strokeWidth="42"
          strokeOpacity=".38"
          fill="none"
        />
        <ArcLabel
          label={family.name.toUpperCase()}
          radius={449}
          reverse={angle > 90 && angle < 270}
          length={Math.min(190, family.name.length * 19)}
          size={27}
          weight={400}
        />
        <g opacity={chart.open} stroke={family.ink} fill="none">
          <path
            d="M-89 -359Q-43 -407 -5 -407T85 -407 M-70 -359Q-15 -392 8 -392T91 -392 M-61 -354Q-3 -375 24 -375T86 -375"
            strokeWidth="2"
          />
        </g>
      </Group>
      <g opacity={1 - chart.open}>{notes}</g>
    </g>
  );
}

export function Currents(chart: Chart) {
  const clip = useId();
  const waves = chart.families.map((f) => <Current key={f.id} family={f} chart={chart} />);

  return (
    <>
      <Frame />
      {waves}
      <defs>
        <clipPath id={clip}>
          <circle r="144" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <River width={535} />
      </g>
      <circle r="144" stroke={gilt} strokeWidth="2" fill="none" />
    </>
  );
}
