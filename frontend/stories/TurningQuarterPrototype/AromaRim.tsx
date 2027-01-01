import { useState } from 'react';
import { Word } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Word';
import { Target } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Target';
import { citrus, cycle, groups, useLabels } from '@stories/MobileWheelPrototype/sample';
import type { Actions } from '@stories/MobileWheelPrototype/MobileWheel';
import {
  Fan,
  Mark,
  Study,
  green,
  ink,
  paper,
  sector,
  useCopy,
} from '@stories/TurningQuarterPrototype/Study';

const step = 45;

type ClusterProps = Actions & {
  position: number;
  angle: number;
  choose: (position: number) => void;
};

function Cluster({ position, angle, selected, toggle, choose }: ClusterProps) {
  const { lang } = useLabels();
  const { group, aromas } = groups[position];
  const label = group.label(lang);
  const open = () => choose(angle > 135 ? cycle(position - 1) : position);
  const visible = angle >= step && angle <= 180 - step;
  const marked = aromas.some(({ id }) => selected.includes(id));
  const slices = aromas.map((note, i) => {
    const axis = angle + (i - 1.5) * (step / 4);
    const active = selected.includes(note.id);
    const name = note.label(lang);
    const pick = () => toggle(note.id);
    return (
      <Target
        key={note.id}
        chart={{}}
        tier="note"
        angle={axis}
        label={name}
        note={note}
        active={active}
        choose={pick}
      >
        <path
          d={sector(step / 4, 259, 484)}
          fill={note.getColor()}
          fillOpacity={active ? 0.86 : 0.37}
          stroke={active ? ink : 'none'}
          strokeWidth={2}
        />
        <Word label={name} radius={356} angle={axis} size={26} room={168} bold={active} />
        {active && <Mark radius={454} angle={axis} />}
      </Target>
    );
  });

  return (
    <g>
      <Target chart={{}} tier="group" angle={angle} label={label} active={visible} choose={open}>
        <path
          d={sector(step, 88, visible ? 258 : 484)}
          fill={group.getColor()}
          fillOpacity={visible ? 0.87 : 0.26}
        />
        <Word
          label={label}
          radius={visible ? 173 : 213}
          angle={angle}
          size={23}
          room={visible ? 150 : 185}
          bold={visible}
        />
        {!visible && marked && <circle cy={-104} r={5} fill={ink} />}
      </Target>
      {visible && slices}
    </g>
  );
}

export function AromaRim(actions: Actions) {
  const { lang, text } = useLabels();
  const copy = useCopy();
  const [current, choose] = useState(citrus);
  const move = (count: number) => choose(cycle(current + count));
  const { family } = groups[current];
  const neighbor = groups[cycle(current + 1)].family;
  const title =
    family === neighbor ? family.label(lang) : family.label(lang) + ' · ' + neighbor.label(lang);

  function draw(offset: number) {
    const start = current - Math.round(offset / step);
    const clusters = [-1, 0, 1, 2].map((index) => {
      const position = cycle(start + index);
      const angle = 67.5 + (start - current + index) * step + offset;
      return (
        <Cluster key={position} position={position} angle={angle} choose={choose} {...actions} />
      );
    });

    return (
      <>
        {clusters}
        <circle r={87} fill="none" stroke={green} strokeWidth={2} />
        <circle r={82} fill="none" stroke={paper} />
      </>
    );
  }

  return (
    <Study title={title} subtitle={copy.spin} hint={text.hold} move={move} byGroup>
      <Fan label={copy.rim} step={step} move={move} radius={86} draw={draw} />
    </Study>
  );
}
