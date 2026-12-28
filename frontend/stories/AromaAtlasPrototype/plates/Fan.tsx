import { useId } from 'react';
import {
  arc,
  Caption,
  type Chart,
  Frame,
  gilt,
  Group,
  Line,
  paper,
  polar,
  Rows,
  seal,
  sector,
  series,
} from '@stories/AromaAtlasPrototype/Common';
import { Motif, River } from '@stories/AromaAtlasPrototype/Illustrations';

function Tassel() {
  const strands = series(35).map((i) => (
    <path
      key={i}
      stroke={i % 3 ? seal : gilt}
      opacity=".76"
      d={`M${(i - 17) * 0.86} 226 Q${(i - 17) * 1.13 - 8} 302 ${(i - 17) * 1.73 + 8} ${360 + 14 * Math.sin(i * 3)}`}
    />
  ));

  return (
    <g fill="none" stroke={seal} strokeWidth="2.1">
      <path d="M0 0V52M0 101V124C-97 197 84 204 0 124C-81 225 86 220 0 124M0 125V216" />
      <path d="M0 135L32 167L0 199L-32 167Z M0 141L26 167L0 193L-26 167Z" />
      <circle cy="167" r="11" fill="#87a698" stroke={gilt} />
      {strands}
      <path d="M-17 230Q-17 199 0 201T17 230Z" fill={seal} />
      <path d="M-16 221H16M-17 226H17" stroke={paper} />
    </g>
  );
}

export function Fan(chart: Chart) {
  const clip = useId();
  const colors = chart.families.map((f) => {
    const column = (f.id + 5) % 12;
    const spread = 16 + 14 * chart.open;
    const angle = (column - 5.5) * spread + 15 * chart.open;
    return (
      <Group key={f.id} family={f} chart={chart} transform={`rotate(${angle})`}>
        <path d="M-4 0L-10-154H10L4 0Z" fill="#c7a36f" stroke={gilt} />
        <path
          d={sector(154, 475, spread / 2 - 0.01)}
          fill={f.wash}
          fillOpacity={f === chart.active ? 0.93 : 0.54}
          stroke={f.ink}
          strokeWidth={f === chart.active ? 3 : 1.1}
        />
        <path
          d={`M0-475L${polar(spread / 2, 475)}L${polar(spread / 2, 154)}L0-154Z`}
          fill={f.ink}
          opacity=".12"
        />
        <path d="M0-155V-473" stroke={paper} strokeWidth="1.8" opacity=".9" />
        <g transform={`translate(0 ${-408 - 17 * chart.open}) rotate(${-angle})`}>
          <Motif id={f.motif} size={74 - 29 * chart.open} ink={f.ink} />
        </g>
        <g transform={`rotate(${-angle})`}>
          <Caption
            name={f.name}
            r={343 + 42 * chart.open}
            angle={angle}
            size={22}
            width={80 + 86 * chart.open}
          />
        </g>
      </Group>
    );
  });
  const bands = [154, 164, 453, 460, 470].map((r) => (
    <path
      key={r}
      d={arc(r, -96 - 69 * chart.open, 96 + 99 * chart.open - 0.01)}
      stroke={gilt}
      fill="none"
      strokeWidth={r === 460 ? 3 : 1.6}
    />
  ));

  return (
    <>
      <g opacity={chart.open}>
        <Frame />
      </g>
      <g transform={`translate(0 ${42 * (1 - chart.open)})`}>
        <g opacity={1 - chart.open}>
          <Tassel />
        </g>
        {colors}
        <defs>
          <clipPath id={clip}>
            <path d={sector(165, 310, 96)} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`} pointerEvents="none" opacity={0.79 * (1 - chart.open)}>
          <g transform="translate(0 -146) scale(1 1.05)">
            <River width={705} />
          </g>
        </g>
        <g pointerEvents="none">{bands}</g>
        <g opacity={1 - chart.open}>
          <circle r="25" fill={gilt} />
          <circle r="21" fill={paper} stroke={seal} />
          <circle r="13" fill={seal} />
          <g transform="translate(0 77)">
            <Line label={chart.active.name.toUpperCase()} width={213} size={31} />
          </g>
          <g fill="none" stroke={gilt} strokeWidth="1.4">
            <path d="M-309 116H-54M54 116H309M-260 320H-54M54 320H260" />
          </g>
          <Rows
            chart={chart}
            family={chart.active}
            x={-171}
            y={134}
            gap={40}
            size={26}
            width={225}
            split
          />
        </g>
      </g>
    </>
  );
}
