import { memo } from 'react';
import type { ProfileGroup } from '@/shared/types/profile';
import { maxRadius, mix, wheelSize } from '@/shared/models/profile';
import type { Plate, Family } from '@stories/AromaAtlasPrototype/atlas';
import {
  Line,
  gilt,
  paper,
  rad,
  sector,
  series,
  type Chart,
} from '@stories/AromaAtlasPrototype/Common';
import { Fan } from '@stories/AromaAtlasPrototype/plates/Fan';
import { Seals } from '@stories/AromaAtlasPrototype/plates/Seals';
import { Lotus } from '@stories/AromaAtlasPrototype/plates/Lotus';
import { Crown } from '@stories/AromaAtlasPrototype/plates/Crown';
import { Lunar } from '@stories/AromaAtlasPrototype/plates/Lunar';
import { Currents } from '@stories/AromaAtlasPrototype/plates/Currents';

const plates = { A: Lotus, D: Fan, F: Currents, G: Seals, H: Lunar, I: Crown };
const unit = 1000 / wheelSize;
const rim = 246 * unit;
const inner = maxRadius * unit + 10;
const slice = sector(inner, rim - 3, 1.43);
const guides = series(5).map((i) => (
  <circle
    key={i}
    r={((i + 1) * unit * maxRadius) / 5}
    stroke={gilt}
    opacity=".46"
    strokeDasharray={i % 2 ? '3 3' : undefined}
    fill="none"
  />
));

// Steer each small bead to the exact starting position of projection.mark.
// The fan changes its aperture while keeping its hinge and ordering.
function startingRadius(plate: Plate, id: number, slot: number) {
  switch (plate) {
    case 'D':
      return 310;
    case 'G':
      return 275;
    case 'H':
      return 307 + 22 * Math.sin(slot * 1.62 + id);
    case 'F':
      return 423;
    case 'I':
      return 411;
    case 'A':
      return 352;
  }
}

function beads(plate: Plate, f: Family, chart: Chart, row?: ProfileGroup) {
  const { open, picks } = chart;
  const aperture = plate === 'D' ? 16 + 14 * open : 30;
  const tilt = plate === 'D' ? (((f.id + 5) % 12) - 5.5) * aperture + 15 * open : f.id * 30;
  const dy = plate === 'D' ? 42 * (1 - open) : 0;
  return f.notes.map(({ id }, i) => {
    const angle = tilt + ((i - 4.5) * aperture) / 10;
    const r = mix(startingRadius(plate, f.id, i), rim, open);
    const on = picks.includes(id);
    const score = on && row && open > 0;
    return (
      <g key={id} transform={`translate(0 ${dy}) rotate(${angle}) translate(0 ${-r})`}>
        <circle
          data-bead={id}
          data-active={on}
          r={score ? 7 + 2 * open : on ? 7 : plate === 'H' ? 4.5 : 2.55}
          fill={on ? f.ink : paper}
          stroke={on ? paper : f.ink}
          strokeWidth={on ? 1.5 : 1.35}
        />
        {score && (
          <text
            data-reading={id}
            opacity={open}
            fill={paper}
            transform={`rotate(${-angle})`}
            dominantBaseline="central"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
          >
            {row.intensities?.[id] ?? '–'}
          </text>
        )}
      </g>
    );
  });
}

function band(f: Family, picks: string[], plate: Plate) {
  const names = f.notes.map(({ id, label }, i) => {
    const angle = f.id * 30 + (i - 4.5) * 3;
    const on = picks.includes(id);
    const flip = Math.sin(angle * rad) < 0;
    return (
      <g key={id} data-slot={id} data-angle={(angle + 360) % 360} transform={`rotate(${angle})`}>
        <path
          d={slice}
          fill={on ? f.ink : f.wash}
          fillOpacity={on ? 1 : plate === 'I' && i % 2 === 0 ? 0.58 : 0.31}
          stroke={on ? f.ink : paper}
        />
        <g
          transform={`translate(0 -313) rotate(${flip ? 90 : -90})`}
          fill={on ? paper : undefined}
          fontWeight={on ? 700 : 400}
        >
          <Line size={13.35} width={88} label={label} />
        </g>
      </g>
    );
  });
  const motif = {
    A: 'M0-16C-6-94-48-175-45-219Q-39-249 0-258Q39-249 45-219C48-175 6-94 0-16Z',
    D: 'M0-14L-64-242L0-256L64-242Z',
    F: 'M0-254C-11-129 87-105 0-2C80-61 106-190 51-249Z',
    G: 'M-40-210a40 40 0 1 1 80 0a40 40 0 1 1-80 0',
    H: 'M0-253L15-194L0-133L-15-194Z',
    I: 'M-8-22L-43-254H43L8-22Z',
  };
  return (
    <g key={f.id}>
      <path d={motif[plate]} fill={f.wash} fillOpacity=".14" transform={`rotate(${f.id * 30})`} />
      {names}
    </g>
  );
}

type Props = Chart & { plate: Plate; title: string; row?: ProfileGroup };
export const Disk = memo(function Disk({ plate, title, row, ...chart }: Props) {
  const Wheel = plates[plate];
  const anchors = chart.families.map((f) => beads(plate, f, chart, row));
  const bands = chart.open > 0 && chart.families.map((f) => band(f, chart.picks, plate));
  return (
    <svg viewBox="-500 -500 1000 1000" role="group" aria-label={title} width="1060" height="1060">
      <Wheel {...chart} />
      <g pointerEvents="none" aria-hidden="true">
        <g opacity={chart.open}>
          <circle r={rim} fill={paper} stroke={gilt} strokeWidth="1.85" />
          {bands}
          {guides}
        </g>
        {anchors}
      </g>
    </svg>
  );
});
