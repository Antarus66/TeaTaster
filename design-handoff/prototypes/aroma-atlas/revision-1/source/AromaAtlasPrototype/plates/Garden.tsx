import {
  type Chart,
  Choice,
  Frame,
  gilt,
  Group,
  indigo,
  Line,
  paper,
  polar,
  seal,
  series,
  Tally,
} from '@stories/AromaAtlasPrototype/Common';
import { Motif } from '@stories/AromaAtlasPrototype/Illustrations';
import type { Family } from '@stories/AromaAtlasPrototype/atlas';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

function Saucer({ chart, family }: { chart: Chart; family: Family }) {
  const [x, y] = polar(family.id * 30, 377);
  const active = chart.active === family;
  const rim = series(20).map((i) => (
    <path
      key={i}
      d="M-12-79Q0-62 12-79Q0-91-12-79Z"
      transform={`rotate(${i * 18})`}
      fill={family.wash}
      stroke={family.ink}
      strokeWidth=".95"
    />
  ));

  return (
    <Group chart={chart} family={family} transform={`translate(${x} ${y})`}>
      <circle r="93" fill={paper} stroke={active ? seal : indigo} strokeWidth={active ? 4 : 1.3} />
      <circle r="88" fill={family.wash} fillOpacity=".32" stroke={family.ink} />
      {rim}
      <circle r="67" fill={paper} stroke={family.ink} strokeWidth="1.75" />
      <circle r="63" fill={family.wash} opacity={active ? 0.8 : 0.33} />
      <g transform="translate(0 -16)">
        <Motif id={family.id} ink={family.ink} size={78} />
      </g>
      <g transform="translate(0 32)">
        <Line label={family.name} width={97} size={26} />
      </g>
      <g transform="translate(0 53)">
        <Tally chart={chart} family={family} radius={3.5} />
      </g>
    </Group>
  );
}

export function Garden(chart: Chart) {
  const f = chart.active;
  const saucers = chart.families.map((family) => (
    <Saucer key={family.id} chart={chart} family={family} />
  ));
  const glaze = series(48).map((i) => (
    <path
      key={i}
      transform={`rotate(${i * 7.5})`}
      d="M0-262Q-19-246 0-231Q19-246 0-262M0-258V-238"
      fill="none"
      stroke={indigo}
    />
  ));
  const leaves = f.notes.map((note, i) => {
    const [x, y] = polar(i * 60 - 30, 151);

    return (
      <Choice key={note.id} note={note} chart={chart} family={f} transform={`translate(${x} ${y})`}>
        <path d="M-70 5Q-16-63 70-5Q14 61-70 5Z" fill={paper} stroke={f.ink} />
        <rect className={s.hit} x="-69" y="-24" width="138" height="48" rx="24" />
        <Line label={note.label} size={23} width={104} />
      </Choice>
    );
  });

  return (
    <>
      <Frame color={indigo} />
      {saucers}
      <circle r="268" stroke={gilt} strokeWidth="4" fill="#c4d6c9" fillOpacity=".59" />
      <circle r="263" stroke={indigo} fill="none" strokeWidth="2" />
      {glaze}
      <circle r="229" stroke={indigo} fill={paper} strokeWidth="3" />
      <circle r="220" stroke={gilt} fill={f.wash} fillOpacity=".43" />
      <circle r="80" fill={paper} stroke={f.ink} />
      <Motif id={f.id} size={130} ink={f.ink} />
      {leaves}
    </>
  );
}
