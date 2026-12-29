import { useId } from 'react';
import { interpolateRgb } from 'd3';
import { band } from '@/design-system/wheels/designs/GlazedCup/Minimalist/band';
import { Target } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Target';
import { Note } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Note';
import { deep } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import type {
  Drawing,
  Section,
  Wedge,
} from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import { Landscape } from '@/design-system/wheels/designs/CloudyMountains/wheel/CloudyMountains/Landscape';
import { Heading } from '@/design-system/wheels/designs/CloudyMountains/wheel/CloudyMountains/Heading';
import { Word } from '@/design-system/wheels/designs/CloudyMountains/wheel/CloudyMountains/Word';

type FamilyProps = { chart: Drawing; position: Wedge };
type GroupProps = FamilyProps & { part: Section };
const edge = 484;
const gap = 0.16;

// About 2–3 px at the usual phone and desktop sizes. Scale with the artwork in previews.
function RimStops({ color, compact }: { color: string; compact: boolean }) {
  return (
    <>
      <stop offset={compact ? 0.988 : 0.994} stopColor={color} />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </>
  );
}

function Wash({ chart, position, active }: FamilyProps & { active: boolean }) {
  const id = useId();
  const color = interpolateRgb(position.family.getColor(), '#9eb3b7')(0.28);
  return (
    <g transform={`rotate(${position.angle})`} pointerEvents="none" aria-hidden="true">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={edge}>
          <stop offset={chart.layout.well / edge} stopColor={color} stopOpacity={0.17} />
          <stop offset=".63" stopColor={color} stopOpacity={0.7} />
          <RimStops color={color} compact={chart.layout.compact} />
        </radialGradient>
      </defs>
      <path
        d={band(chart.layout.well, edge, position.span - gap, 0)}
        fill={`url(#${id})`}
        opacity={active ? 0.69 : 0.58}
      />
    </g>
  );
}

function Header({ chart, position, active }: FamilyProps & { active: boolean }) {
  const id = useId();
  const { family, parts, angle, span } = position;
  const { inspection, layout, language } = chart;
  const label = family.label(language);
  const pigment = family.getColor();

  function inspect(trigger: SVGGElement) {
    if (!inspection) return;

    if (active) return inspection.close();

    const last = !inspection.groupId && parts.find((p) => p.group.id === inspection.lastGroupId);
    inspection.open((last || parts[0]).group.id, trigger);
  }

  return (
    <Target
      tier="family"
      id={family.id}
      angle={angle}
      label={label}
      active={active}
      activate={inspection ? inspect : undefined}
    >
      <path
        d={band(layout.rim, edge, span - gap, 0)}
        fill={`url(#${id})`}
        fillOpacity={active ? 1 : 0.08}
      />
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={edge}>
          <RimStops color={active ? deep(pigment) : pigment} compact={layout.compact} />
        </radialGradient>
      </defs>
      <g fill={active ? 'var(--tt-color-panel)' : 'var(--tt-color-ink)'}>
        <Heading
          position={position}
          label={label}
          radius={(layout.rim + edge) / 2}
          compact={layout.compact}
        />
      </g>
    </Target>
  );
}

function Notes({ chart, position, part }: GroupProps) {
  const { split, rim } = chart.layout;
  const outer = rim - 12;
  const pigment = position.family.getColor();
  return part.leaves.map(({ node, span, angle }) => {
    const active = chart.choices.selected.includes(node.id);
    return (
      <Note key={node.id} node={node} angle={angle} chart={chart}>
        <path
          d={band(split + 1, rim - 1, span - 0.02, 0)}
          fill={active ? pigment : part.group.getColor()}
          fillOpacity={active ? 0.68 : 0}
        />
        <Word
          angle={angle}
          label={node.label(chart.language)}
          radius={outer}
          space={outer - split - 10}
          size={16}
          active={active}
        />
        {active && <circle cy={-outer - 6} r="3.1" fill={deep(pigment)} pointerEvents="none" />}
      </Note>
    );
  });
}

function Group({ chart, position, part }: GroupProps) {
  const { inspection, layout, language, choices } = chart;
  const { compact, well, rim, split } = layout;
  const { group, angle, span } = part;
  const active = inspection?.groupId === group.id;
  const marked = compact && part.leaves.some(({ node }) => choices.selected.includes(node.id));
  const label = group.label(language);
  const pigment = position.family.getColor();

  function inspect(trigger: SVGGElement) {
    if (active) inspection?.close();
    else inspection?.open(group.id, trigger);
  }

  return (
    <g>
      {!compact && part !== position.parts[0] && (
        <path
          transform={`rotate(${angle - span / 2})`}
          d={`M0 -${well + 8}V-${rim - 5}`}
          stroke={deep(pigment)}
          strokeWidth=".85"
          opacity=".23"
          pointerEvents="none"
        />
      )}
      <Target
        tier="group"
        id={group.id}
        label={label}
        angle={angle}
        active={active}
        activate={inspection ? inspect : undefined}
      >
        <path
          d={band(well, split, span - 0.04, 0)}
          fill={active ? pigment : group.getColor()}
          fillOpacity={active ? 0.78 : 0.06}
        />
        <Word
          angle={angle}
          label={label}
          radius={compact ? (well + split) / 2 : split - 10}
          space={split - well - (compact ? 36 : 24)}
          size={compact ? 29 : 15.65}
          centered={compact}
          active={active}
        />
        {marked && <circle cy={-well - 11} r="5" fill={deep(pigment)} pointerEvents="none" />}
      </Target>
      {!compact && <Notes chart={chart} position={position} part={part} />}
    </g>
  );
}

function Family({ chart, position }: FamilyProps) {
  const active = position.parts.some(({ group }) => chart.inspection?.groupId === group.id);
  const groups = position.parts.map((part) => (
    <Group key={part.group.id} chart={chart} position={position} part={part} />
  ));
  return (
    <g>
      <Wash chart={chart} position={position} active={active} />
      <Header chart={chart} position={position} active={active} />
      {groups}
    </g>
  );
}

export function CloudyMountains(chart: Drawing) {
  const families = chart.layout.families.map((position) => (
    <Family key={position.family.id} position={position} chart={chart} />
  ));
  return (
    <>
      <Landscape radius={chart.layout.well} />
      {families}
    </>
  );
}
