import { Fragment } from 'react';
import { useWheelTouch } from '@/design-system/wheels/interaction/useWheelTouch';
import { rimLines } from '@/shared/models/wheel';
import { band } from '@/design-system/organisms/AromaCircle/geometry';
import { Clay } from '@/design-system/wheels/designs/Shino/wheel/Shino/Clay';
import { Rim } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Rim';
import { Target } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Target';
import { Word } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Word';
import { Arc } from '@/design-system/wheels/designs/Shino/wheel/Shino/marks/Arc';
import { cycle, families, groups, useLabels } from '@stories/MobileWheelPrototype/sample';
import { useTurn } from '@stories/MobileWheelPrototype/useTurn';
import s from '@stories/MobileWheelPrototype/mobile.module.css';

type Props = {
  current: number;
  selected: string[];
  choose: (index: number) => void;
};

const step = 360 / families.length;
const sector = (span: number, inner: number, outer: number) =>
  band(-span / 2, span / 2, inner, outer);
const ink = 'var(--tt-color-ink)';
const green = 'var(--tt-color-green)';

export function FamilyCircle({ current, selected, choose }: Props) {
  const { lang, text } = useLabels();
  const touch = useWheelTouch();
  const petals = families.map(({ family, angle, span }, index) => {
    const active = family === groups[current].family;
    const inspect = () => choose(index * 2);
    const marked = family.leaves().some(({ id }) => selected.includes(id));
    const label = family.label(lang);
    const lines = rimLines(label, label.length > 10);
    const words = lines.map((line, i) => (
      <g
        key={line}
        transform={`translate(${(i - (lines.length - 1) / 2) * (angle < 0 || angle > 180 ? -1 : 1) * 41},0)`}
      >
        {i > 0 && ' '}
        <Word
          label={line}
          radius={350}
          angle={angle}
          size={lines.length > 1 ? 36 : 43}
          room={214}
          bold={active}
        />
      </g>
    ));
    return (
      <Target
        key={family.id}
        tier="family"
        chart={{}}
        angle={angle}
        active={active}
        label={label}
        choose={inspect}
      >
        <path
          d={sector(span - 0.6, 208, 484)}
          fill={family.getColor()}
          fillOpacity={active ? 0.91 : 0.48}
          stroke={active ? ink : 'none'}
          strokeWidth={4}
        />
        {words}
        {marked && <circle cy={-233} r={10} fill={ink} />}
      </Target>
    );
  });

  return (
    <svg
      viewBox="-500 -500 1000 1000"
      className={s.wheel}
      role="group"
      aria-label={text.tap}
      onPointerDown={touch.rememberTouch}
      onPointerCancel={touch.clearTouch}
      onClickCapture={touch.redirectClick}
    >
      <Clay radius={208} />
      {petals}
      <Rim />
    </svg>
  );
}

function Locator({ start, span }: { start: number; span: number }) {
  const rings = families.map(({ family }, index) => (
    <path
      key={family.id}
      d={band(index * step, (index + 1) * step - 1, 21, 37)}
      fill={family.getColor()}
    />
  ));
  return (
    <svg aria-hidden className={s.locator} viewBox="-44 -44 88 88">
      <g transform="rotate(-56.25)">
        {rings}
        <path
          d={band(start * step, start * step + span, 18, 41)}
          fill="none"
          stroke={green}
          strokeWidth={3}
        />
      </g>
    </svg>
  );
}

export function Quarter({ current, selected, choose, expanded }: Props & { expanded?: boolean }) {
  const { lang, text } = useLabels();
  const rotate = (count: number) => choose(cycle(current - 2 * count));
  const { offset, handlers } = useTurn(step, rotate);
  const start = Math.floor(current / 2) - (expanded ? 2 : 1);

  // Draw only the visible quarter and its two moving edges. Keep text upright after a turn.
  const petals = families.map(({ family, groups: parts }, index) => {
    const angle = (((index - start + families.length) % families.length) + 0.5) * step + offset;
    const center = angle > 180 ? angle - 360 : angle;

    if (center <= (expanded ? step / 2 : -step / 2) || center >= 90 + step / 2) return null;

    const active = groups[current].family === family;
    const label = family.label(lang);
    const lines = rimLines(label, label.length > 11);
    const captions = lines.map((line, i) => (
      <Fragment key={line}>
        {i > 0 && ' '}
        <Arc
          label={line}
          angle={center}
          span={step}
          size={22}
          radius={440 + ((lines.length - 1) / 2 - i) * 25}
        />
      </Fragment>
    ));
    const inspectFamily = () => choose(index * 2);
    const slices = parts.map(({ group, leaves }, part) => {
      const position = index * 2 + part;
      const inspect = () => choose(position);
      const marked = leaves.some(({ node }) => selected.includes(node.id));
      const picked = current === position;
      const name = group.label(lang);
      const axis = center + ((part - 0.5) * step) / 2;
      return (
        <Target
          key={group.id}
          chart={{}}
          tier="group"
          angle={axis}
          label={name}
          active={picked}
          choose={inspect}
        >
          <path
            d={sector(step / 2 - 0.2, 158, 396)}
            fill={group.getColor()}
            fillOpacity={picked ? 0.88 : 0.39}
            stroke={picked ? ink : 'none'}
            strokeWidth={2}
          />
          <Word label={name} angle={axis} size={24} radius={285} room={198} bold={picked} />
          {marked && <circle cy={-174} r={5} fill={ink} />}
        </Target>
      );
    });
    return (
      <g key={family.id}>
        <Target
          chart={{}}
          tier="family"
          angle={center}
          label={label}
          active={active}
          choose={inspectFamily}
        >
          <path
            d={sector(step - 0.28, 397, 484)}
            fill={active ? green : family.getColor()}
            fillOpacity={active ? 1 : 0.65}
          />
          <g fontFamily="var(--tt-font-heading)" fill={active ? 'var(--tt-color-on-green)' : ink}>
            {captions}
          </g>
        </Target>
        {slices}
      </g>
    );
  });

  return (
    <div className={s.quarter}>
      <svg
        viewBox={expanded ? '68 -490 422 490' : '0 -500 500 500'}
        className={s.wheel}
        role="group"
        aria-label={text.drag}
        {...handlers}
      >
        <Clay radius={1} />
        <g
          transform={expanded ? 'translate(115 -43) scale(0.083)' : 'translate(65 -65) scale(0.13)'}
        >
          <Clay radius={438} />
          <circle r={484} stroke={ink} strokeOpacity={0.45} strokeWidth={8} fill="none" />
        </g>
        {petals}
        <Rim />
      </svg>
      <Locator start={start + (expanded ? 1 : 0) - offset / step} span={expanded ? step * 3 : 90} />
    </div>
  );
}
