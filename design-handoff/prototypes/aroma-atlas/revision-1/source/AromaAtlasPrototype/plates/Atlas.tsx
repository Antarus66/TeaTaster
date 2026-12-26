import {
  Caption,
  type Chart,
  Choice,
  Frame,
  Group,
  indigo,
  Line,
  paper,
  polar,
  seal,
  sector,
  series,
  Tally,
} from '@stories/AromaAtlasPrototype/Common';
import { Motif } from '@stories/AromaAtlasPrototype/Illustrations';
import type { Family } from '@stories/AromaAtlasPrototype/atlas';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

function Sky() {
  const ticks = series(180).map((i) => (
    <path
      key={i}
      d={i % 5 ? 'M0-468v6' : 'M0-471v15'}
      transform={`rotate(${i * 2})`}
      strokeWidth={i % 5 ? 1 : 2.5}
    />
  ));
  const stars = series(385).map((i) => {
    const [x, y] = polar(i * 137.508, 222 + 174 * (i / 385));
    return <circle key={i} cx={x} cy={y} r={i % 11 ? 1.45 : 3.1} fill={i % 4 ? indigo : seal} />;
  });
  const marks = series(12).map((i) => (
    <g key={i} transform={`rotate(${i * 30 + 15})`}>
      <path d="M0 -259Q-1-319 -9-362Q0-410 0-449Q0-410 9-362Q1-319 0-259" fill="none" />
      <path d="M0-328L-5-362L0-387L5-362Z" fill={indigo} />
    </g>
  ));

  return (
    <g aria-hidden="true">
      <Frame color={indigo} />
      <g fill="none" stroke={indigo} opacity=".7">
        {ticks}
        <circle r="450" />
        <circle r="362" strokeDasharray="1 9" strokeWidth="2" />
        {marks}
      </g>
      <g opacity=".55">{stars}</g>
    </g>
  );
}

// Six stars per group. Keep the point order when magnifying the constellation.
const traces = [
  '012345',
  '015243',
  '012354',
  '054123',
  '051234',
  '012435',
  '015432',
  '021354',
  '054321',
  '051243',
  '015342',
  '052143',
];

function positions(id: number) {
  return series(6).map((i) =>
    polar(i * 60 - 30 + 5 * Math.sin(id * 4 + i * 3), 130 + 10 * Math.cos(id * 9 + i * 2.35)),
  );
}

function trace(pts: number[][], id: number) {
  return traces[id]
    .split('')
    .map((v) => pts[Number(v)])
    .join(' ');
}

function StarGroup({ family, chart }: { family: Family; chart: Chart }) {
  const angle = family.id * 30;
  const [x, y] = polar(angle, 321);
  const pts = positions(family.id);
  const ink = family.id % 3 === 0 ? seal : indigo;
  const stars = pts.map(([cx, cy], i) => (
    <circle
      key={i}
      cx={cx}
      cy={cy}
      r={i % 3 ? 10 : 15}
      fill={chart.picks.includes(family.notes[i].id) ? seal : i % 2 ? paper : ink}
      stroke={ink}
      strokeWidth="4"
    />
  ));
  const active = family === chart.active;

  return (
    <Group chart={chart} family={family}>
      <path transform={`rotate(${angle})`} d={sector(229, 449, 14.9)} fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r="76"
        stroke={active ? seal : ink}
        fill={family.wash}
        fillOpacity={active ? 0.45 : 0.2}
        strokeWidth={active ? 3 : 1}
      />
      <g transform={`translate(${x} ${y}) scale(.445)`}>
        <polyline points={trace(pts, family.id)} stroke={ink} strokeWidth="3.5" fill="none" />
        {stars}
      </g>
      <Caption name={family.name} r={421} angle={angle} size={29} />
      <g transform={`rotate(${angle}) translate(0 -239)`}>
        <Tally chart={chart} family={family} />
      </g>
    </Group>
  );
}

export function Atlas(chart: Chart) {
  const f = chart.active;
  const groups = chart.families.map((family) => (
    <StarGroup key={family.id} family={family} chart={chart} />
  ));
  const pts = positions(f.id);
  const stars = f.notes.map((note, i) => {
    const [x, y] = pts[i];
    const [dx, dy] = polar(i * 60 - 30, 141);
    const labelY = dy + (i < 2 ? -28 : 30);
    const chosen = chart.picks.includes(note.id);

    return (
      <Choice
        key={note.id}
        note={note}
        chart={chart}
        family={f}
        transform={`translate(${dx} ${labelY})`}
      >
        <path d={`M${x - dx} ${y - labelY}L0 0`} stroke={indigo} />
        <g transform={`translate(${x - dx} ${y - labelY + 20})`}>
          <circle
            cy="-20"
            r="13"
            stroke={chosen ? seal : indigo}
            strokeWidth="2"
            fill={chosen ? seal : paper}
          />
          <circle cy="-20" r="6" fill={chosen ? paper : indigo} />
        </g>
        <rect x="-62" y="-17" width="124" height="34" rx="14" fill={paper} />
        <rect x="-62" y="-17" width="124" height="34" rx="14" className={s.hit} />
        <Line label={note.label} size={23} width={113} />
      </Choice>
    );
  });

  return (
    <>
      <Sky />
      {groups}
      <circle r="222" fill={paper} stroke={indigo} strokeWidth="2" />
      <Frame radius={216} color={indigo} />
      <polyline
        points={trace(pts, f.id)}
        stroke={indigo}
        strokeWidth="2"
        opacity=".74"
        fill="none"
      />
      <circle r="50" fill={paper} />
      <circle r="50" fill={f.wash} fillOpacity=".42" stroke={f.ink} />
      <Motif id={f.id} size={82} ink={f.ink} />
      {stars}
    </>
  );
}
