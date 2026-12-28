import { Fragment, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { interpolateRgb } from 'd3';
import { shinoBands, type Aroma, type AromaTree, type ShinoBand } from '@/shared/models/wheel';
import { languageFor } from '@/shared/i18n/format';
import { band } from '@/design-system/organisms/AromaCircle/geometry';
import type { Editor } from '@/design-system/organisms/AromaCircle/useIntensity';
import { Arc } from '@/design-system/organisms/AromaCircle/Shino/marks/Arc';
import { Word } from '@/design-system/organisms/AromaCircle/Shino/marks/Word';
import { Target } from '@/design-system/organisms/AromaCircle/Shino/marks/Target';
import { Rim } from '@/design-system/organisms/AromaCircle/Shino/marks/Rim';
import { Clay } from '@/design-system/organisms/AromaCircle/Shino/Clay';
import { List, type Inspection } from '@/design-system/organisms/AromaCircle/Shino/List';
import { useShelf } from '@/design-system/organisms/AromaCircle/Shino/browser/ShelfScope';
import reference from '@/design-system/organisms/AromaCircle/Shino/shino.json';
import s from '@/design-system/organisms/AromaCircle/Shino/Shino.module.css';

type Props = {
  tree: AromaTree;
  compact: boolean;
  projection?: boolean;
  miniature?: boolean;
  selected: string[];
  onPick?: (a: Aroma) => void;
  intensity?: Editor;
  onPreview?: (node: Aroma, element: SVGGElement) => void;
  onLeave?: () => void;
};
type Chart = Props & {
  language: string;
  current?: Inspection;
  inspect?: (next: Inspection) => void;
  start: number;
  split: number;
  head: number;
};
const rotate = (angle: number) => 'rotate(' + angle + ')';
const sector = (span: number, start: number, end: number) => band(-span / 2, span / 2, start, end);

type SectionProps = { chart: Chart; row: ShinoBand; deep: string };
function Wash({ chart, row, deep }: SectionProps) {
  const { start, current } = chart;
  const id = useId();
  const color = interpolateRgb(row.family.getColor(), reference.clay)(0.28);
  return (
    <g transform={rotate(row.angle)} pointerEvents="none" aria-hidden="true">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="484">
          <stop offset={start / 484} stopColor={color} stopOpacity=".68" />
          <stop offset=".63" stopColor={color} />
          <stop offset="1" stopColor={color} />
        </radialGradient>
      </defs>
      <path
        d={sector(row.span - 0.3, start, 484)}
        fill={'url(#' + id + ')'}
        opacity={current?.family === row.family ? 0.43 : 0.32}
      />
      <path
        d={'M0 -' + (start + 9) + 'V-483'}
        transform={rotate(-row.span / 2)}
        stroke={deep}
        strokeWidth="1.15"
        opacity=".18"
      />
    </g>
  );
}

function Caption({ chart, row, deep }: SectionProps) {
  const { family, angle, span } = row;
  const { language, compact, head, current, inspect } = chart;
  const active = family === current?.family;
  const label = family.label(language);
  const print = reference.families.find((f) => f.color === family.getColor());
  const title =
    print && print[languageFor(language).key] === label
      ? print.brief[['en', 'ua', 'cs'].indexOf(languageFor(language).key)]
      : label;
  const radius = (head + 484) / 2;
  const size = compact ? 32 : 21;
  const tight = title.length * size * 0.5 > (span * Math.PI * radius) / 180 - 16;
  const lines = tight && title.includes(' ') ? title.split(' ') : [title];
  const labels = lines.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <Arc
        label={line}
        angle={angle}
        radius={
          radius +
          ((lines.length - 1) / 2 - i) *
            size *
            (Math.cos((angle * Math.PI) / 180) < 0 ? -1.08 : 1.08)
        }
        size={tight && lines.length === 1 ? size * 0.89 : size}
        span={span - 1}
      />
    </Fragment>
  ));
  const choose = inspect ? () => inspect({ family }) : undefined;
  const name = label === title || label.startsWith(title + ' ') ? label : title + ' · ' + label;
  return (
    <Target chart={chart} tier="family" label={name} angle={angle} active={active} choose={choose}>
      <path
        d={sector(span - 0.3, head, 484)}
        fill={active ? deep : family.getColor()}
        fillOpacity={active ? 1 : 0.25}
      />
      <g
        fontFamily="var(--tt-font-heading)"
        fill={active ? 'var(--tt-color-panel)' : 'var(--tt-color-ink)'}
      >
        {labels}
      </g>
    </Target>
  );
}

type Part = ShinoBand['groups'][number];
function Notes({ chart, row, deep, part, index }: SectionProps & { part: Part; index: number }) {
  const { group, center, width, leaves } = part;
  const { family } = row;
  const { inspect, selected, language, start, split, head, compact } = chart;
  const active = chart.current?.group === group;
  const choose = inspect ? () => inspect({ family, group }) : undefined;
  const marked = leaves.some(({ node }) => selected.includes(node.id));
  const choices =
    !compact &&
    leaves.map(({ node, span, angle }) => {
      const picked = selected.includes(node.id);
      const pick = chart.onPick ? () => chart.onPick?.(node) : undefined;
      const label = node.label(language);
      return (
        <Target
          chart={chart}
          key={node.id}
          tier="note"
          note={node}
          label={label}
          active={picked}
          angle={angle}
          choose={pick}
        >
          <path
            d={sector(span - 0.02, split + 1, head - 1)}
            fill={picked ? family.getColor() : group.getColor()}
            fillOpacity={picked ? 0.68 : 0}
          />
          <g className={s.note} fill="var(--tt-color-ink)">
            <Word
              angle={angle}
              label={label}
              alignRim
              radius={head - 12}
              room={head - split - 22}
              size={16}
              bold={picked}
            />
          </g>
          {picked && <circle cy={6 - head} r="3.1" fill={deep} />}
        </Target>
      );
    });
  return (
    <g>
      {index > 0 && !compact && (
        <path
          transform={rotate(center - width / 2)}
          d={'M0 -' + (start + 8) + 'V-' + (head - 5)}
          stroke={deep}
          strokeWidth=".85"
          opacity=".23"
          pointerEvents="none"
        />
      )}
      <Target
        chart={chart}
        tier="group"
        angle={center}
        label={group.label(language)}
        active={active}
        choose={choose}
      >
        <path
          d={sector(width - 0.04, start, split)}
          fill={active ? family.getColor() : group.getColor()}
          fillOpacity={active ? 0.78 : 0.16}
        />
        <g fill="var(--tt-color-ink)">
          <Word
            angle={center}
            radius={compact ? (start + split) / 2 : split - 10}
            label={group.label(language)}
            size={compact ? 29 : 15.65}
            room={split - start - (compact ? 36 : 24)}
            alignRim={!compact}
            bold={active}
          />
          {compact && marked && <circle cy={-start - 11} r="5" fill={deep} />}
        </g>
      </Target>
      {choices}
    </g>
  );
}

function Section({ chart, row }: Omit<SectionProps, 'deep'>) {
  const deep =
    reference.families.find((f) => f.color === row.family.getColor())?.deep ??
    'var(--tt-color-ink)';
  const props = { chart, row, deep };
  const groups = row.groups.map((part, index) => (
    <Notes key={part.group.id} {...props} part={part} index={index} />
  ));
  return (
    <g>
      <Wash {...props} />
      <Caption {...props} />
      {groups}
    </g>
  );
}

export function Shino(props: Props) {
  const { tree, compact, projection, miniature } = props;
  const { i18n, t } = useTranslation();
  const bands = useMemo(() => shinoBands(tree, compact), [tree, compact]);
  const [current, focus] = useState<Inspection>();
  const parent = useShelf();
  const shelf = miniature || projection ? null : parent?.element;
  const origin = useRef<SVGGElement | null>(null);
  function close() {
    focus(undefined);
    origin.current?.focus({ preventScroll: true });
  }
  function inspect(next: Inspection) {
    if (next.family === current?.family && next.group === current.group) return close();

    if (document.activeElement instanceof SVGGElement) origin.current = document.activeElement;

    parent?.show();
    focus(next);
    requestAnimationFrame(() => {
      if (!shelf) return;

      shelf.scrollTop = 0;
      shelf
        .querySelector<HTMLButtonElement>('button:not(:disabled)')
        ?.focus({ preventScroll: true });
    });
  }
  function escape(e: KeyboardEvent<SVGGElement>) {
    if (e.key === 'Escape' && current) close();
  }
  const chart: Chart = {
    ...props,
    language: i18n.language,
    current,
    inspect: shelf ? inspect : undefined,
    start: compact ? 187 : 145,
    split: compact ? 408 : 265,
    head: compact ? 408 : 426,
  };
  const sections = bands.map((row) => <Section key={row.family.id} row={row} chart={chart} />);
  return (
    <g onKeyDown={escape}>
      <Clay radius={chart.start} />
      {sections}
      <Rim />
      {current &&
        shelf &&
        createPortal(
          <List
            current={current}
            language={i18n.language}
            selected={props.selected}
            intensity={props.intensity}
            onPick={props.onPick}
            back={close}
            closeLabel={t('ui.selections')}
          />,
          shelf,
        )}
    </g>
  );
}
