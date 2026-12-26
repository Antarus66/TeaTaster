import { ArcLabel } from '@/design-system';
import {
  type Chart,
  Choice,
  Frame,
  gilt,
  Group,
  Line,
  paper,
  Tally,
} from '@stories/AromaAtlasPrototype/Common';
import { Motif, Blossom } from '@stories/AromaAtlasPrototype/Illustrations';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

const petal =
  'M0-120 C-48-134-76-279-88-344 C-95-409-28-431 0-466 C28-431 95-409 88-344 C76-279 48-134 0-120Z';
const sepal = 'M0-204 Q-95-380 0-451 Q95-380 0-204Z';

export function Lotus(chart: Chart) {
  const under = chart.families.map((f) => (
    <g key={f.id} transform={`rotate(${f.id * 30 + 15})`} stroke={f.ink}>
      <path d={sepal} fill={f.wash} fillOpacity=".42" />
      <path
        d="M0-291V-445 M0-407Q-22-416-20-425 M0-407Q22-416 20-425 M0-396Q-24-402-29-413 M0-396Q24-402 29-413"
        fill="none"
      />
      <circle cy="-432" r="4.5" fill={f.ink} />
    </g>
  ));
  const leaves = chart.families.map((f) => {
    const angle = f.id * 30;
    const flip = angle > 90 && angle < 270;
    const active = f === chart.active;
    const notes = f.notes.map((note, i) => {
      // Keep long words near the wide end and align walnut with oak on the adjoining petal.
      const row = [7, 8, 10].includes(f.id) ? 9 - i : i;
      const r = 332 - row * 19;
      const w = Math.min(148, r * 0.52 - 15);

      return (
        <Choice
          key={note.id}
          note={note}
          chart={chart}
          family={f}
          transform={`translate(0 -${r}) rotate(${flip ? 180 : 0})`}
        >
          <rect x={-w / 2} y="-9.5" width={w} height="19" rx="9" className={s.hit} />
          <Line label={note.label} size={16.5} width={w - 6} />
        </Choice>
      );
    });

    return (
      <g key={f.id} transform={`rotate(${angle})`}>
        <Group chart={chart} family={f}>
          <path d={petal} fill={paper} />
          <path
            d={petal}
            fill={f.wash}
            fillOpacity={active ? 0.88 : 0.58}
            stroke={f.ink}
            strokeWidth={active ? 4 : 1.55}
          />
          <path
            d={petal}
            fill="none"
            transform="translate(0 -16) scale(.93 .945)"
            stroke={f.ink}
            strokeWidth="1.1"
          />
          <path
            d="M-88 -344Q0-361 88-344C95-409 28-431 0-466C-28-431 -95-409-88-344"
            fill={f.wash}
            opacity=".7"
          />
          <path d="M-80 -348Q0-365 80-348 M-65-392Q0-401 65-392" fill="none" stroke={f.ink} />
          <g transform={`translate(0 -419) rotate(${flip ? 180 : 0})`}>
            <Motif id={f.motif} size={48} ink={f.ink} />
          </g>
          <ArcLabel
            label={f.name.toUpperCase()}
            radius={376 + chart.open * 10}
            reverse={flip}
            length={Math.min(138, f.name.length * 17)}
            size={25}
            weight={400}
          />
          <g opacity={1 - chart.open} transform="translate(0 -148)">
            <Tally chart={chart} family={f} radius={3} />
          </g>
        </Group>
        <g opacity={1 - chart.open}>{notes}</g>
      </g>
    );
  });

  return (
    <>
      <Frame />
      {under}
      {leaves}
      <circle r="138" fill={paper} stroke={gilt} />
      <Frame radius={133} />
      <g transform={`scale(${1 - chart.open})`}>
        <Blossom />
      </g>
    </>
  );
}
