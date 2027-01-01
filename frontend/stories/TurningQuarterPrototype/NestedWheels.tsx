import { useState } from 'react';
import { rimLines } from '@/shared/models/wheel';
import { Button } from '@/design-system';
import { Clay } from '@/design-system/wheels/designs/Shino/wheel/Shino/Clay';
import { Rim } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Rim';
import { Word } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Word';
import { Target } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Target';
import type { Actions } from '@stories/MobileWheelPrototype/MobileWheel';
import { citrus, cycle, families, groups, useLabels } from '@stories/MobileWheelPrototype/sample';
import { useTurn } from '@stories/MobileWheelPrototype/useTurn';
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
import styles from '@stories/TurningQuarterPrototype/study.module.css';

type Level = 'family' | 'group' | 'aroma';
const step = 360 / families.length;

type DiscProps = Actions & {
  current: number;
  open: (position: number, level: Level) => void;
  notes: boolean;
};

function Disc({ current, notes, open, selected, toggle }: DiscProps) {
  const { lang } = useLabels();
  const copy = useCopy();
  const { family, aromas } = groups[current];
  const [rotation, turn] = useState(0);
  const rotate = (count: number) => turn(rotation + count * 90);
  const { handlers, offset } = useTurn(90, rotate);
  const back = () => open(current, notes ? 'group' : 'family');
  const first = current - (current % 2);
  const items = notes ? aromas : [groups[first].group, groups[first + 1].group];
  const slices = items.map((item, index) => {
    const angle = (notes ? 45 + index * 90 : index * 180) + rotation + offset;
    const label = item.label(lang);
    const active = notes && selected.includes(item.id);
    const marked = notes
      ? active
      : groups[first + index].aromas.some(({ id }) => selected.includes(id));
    const pick = () => (notes ? toggle(item.id) : open(first + index, 'aroma'));
    const side = !notes && rotation % 180 !== 0;
    const width = notes ? 286 : side ? 245 : 518;
    const lines = rimLines(label, label.length * 25 > width);
    const caption = lines.map((line, i) => (
      <text
        key={line}
        y={(i - (lines.length - 1) / 2) * 55}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={notes ? 47 : 52}
        fontWeight={active ? 700 : 500}
        textLength={line.length * 27 > width ? width : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {line}
      </text>
    ));

    return (
      <Target
        key={item.id}
        chart={{}}
        tier={notes ? 'note' : 'group'}
        angle={angle}
        label={label}
        note={notes ? aromas[index] : undefined}
        active={active}
        choose={pick}
      >
        <path
          d={sector(360 / items.length, 151, 484)}
          fill={item.getColor()}
          fillOpacity={active ? 0.88 : 0.43}
          stroke={active ? ink : 'none'}
          strokeWidth={4}
        />
        <g transform={`translate(0 -298) rotate(${-angle})`} pointerEvents="none">
          {caption}
        </g>
        {marked && (
          <g transform="scale(2)">
            <Mark radius={207} angle={angle} />
          </g>
        )}
      </Target>
    );
  });

  return (
    <div className={styles.nested}>
      <svg
        className={styles.disc}
        viewBox="-494 -494 988 988"
        role="group"
        aria-label={notes ? copy.aroma : copy.group}
        {...handlers}
      >
        <Clay radius={150} />
        {slices}
        <circle r={148} fill="none" stroke={green} strokeWidth={4} />
        <Rim />
      </svg>
      <Button
        className={styles.back}
        onClick={back}
        aria-label={copy.back + ' · ' + (notes ? family.label(lang) : copy.families)}
      >
        <span aria-hidden>←</span>
        {copy.back}
      </Button>
    </div>
  );
}

export function NestedWheels(actions: Actions) {
  const { lang, text } = useLabels();
  const copy = useCopy();
  const [current, choose] = useState(citrus);
  const [level, show] = useState<Level>('family');
  const { family, group } = groups[current];
  const notes = level === 'aroma';
  const move = (count: number) => choose(cycle(current + count * (notes ? 1 : 2)));

  function open(position: number, next: Level) {
    choose(position);
    show(next);
  }

  function draw(offset: number) {
    const start = Math.floor(current / 2) - Math.round(offset / step);
    return Array.from({ length: 10 }, (_, index) => {
      const row = start + index - 4;
      const position = cycle(row * 2);
      const angle = 90 + (row - Math.floor(current / 2) - 0.5) * step + offset;

      if (angle <= -step / 2 || angle >= 180 + step / 2) return null;

      const item = groups[position].family;
      const label = item.label(lang);
      const active = item === family;
      const edge = angle < step || angle > 180 - step;
      const lines = rimLines(label, label.length > (edge ? 10 : 14));
      const caption = lines.map((line, i) => (
        <g key={line} transform={`translate(${(i - (lines.length - 1) / 2) * 30} 0)`}>
          <Word
            label={line}
            angle={angle}
            radius={edge ? 250 : 278}
            room={edge ? 160 : 211}
            size={lines.length === 1 ? 29 : 26}
            bold={active}
          />
        </g>
      ));
      const marked = item.leaves().some(({ id }) => actions.selected.includes(id));
      const inspect = () => open(position, 'group');
      return (
        <Target
          key={item.id}
          chart={{}}
          tier="family"
          angle={angle}
          label={label}
          active={active}
          choose={inspect}
        >
          <path
            d={sector(step, 119, 484)}
            fill={item.getColor()}
            fillOpacity={active ? 0.76 : 0.39}
          />
          <path
            d={sector(step, 413, 484)}
            fill={active ? green : item.getColor()}
            fillOpacity={active ? 1 : 0.8}
          />
          {caption}
          {marked && <Mark radius={141} angle={angle} />}
          <path
            d="M-7 -457L0 -466L7 -457"
            stroke={active ? paper : ink}
            fill="none"
            strokeWidth={2.5}
            pointerEvents="none"
          />
        </Target>
      );
    });
  }

  const title = notes ? group.label(lang) : family.label(lang);
  const subtitle = notes ? family.label(lang) : level === 'group' ? copy.groups : copy.spin;

  return (
    <Study
      title={title}
      subtitle={subtitle}
      hint={notes ? text.hold : level === 'group' ? copy.spin : copy.family}
      move={move}
      byGroup={notes}
    >
      {level === 'family' ? (
        <Fan label={text.drag} step={step} move={move} radius={119} draw={draw} />
      ) : (
        <>
          <p>{copy[level]}</p>
          <Disc key={level} current={current} notes={notes} open={open} {...actions} />
        </>
      )}
    </Study>
  );
}
