import { useId } from 'react';
import { band } from '@/design-system/wheels/designs/GlazedCup/Minimalist/band';
import { Target } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Target';
import { Note } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Note';
import { deep } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import type {
  Drawing,
  Section,
  Wedge,
} from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import { FamilyName } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/labels/FamilyName';
import { Radial } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/labels/Radial';

type FamilyProps = { chart: Drawing; position: Wedge };
type PartProps = FamilyProps & { part: Section };

function Family({ chart, position }: FamilyProps) {
  const { family, parts, angle, span } = position;
  const { inspection, layout, language } = chart;
  const { compact, well, split, rim } = layout;
  const id = useId();
  const active = parts.some(({ group }) => group.id === inspection?.groupId);
  const label = family.label(language);
  const color = family.getColor();
  const accent = deep(color);

  function inspect(trigger: SVGGElement) {
    if (!inspection) return;

    if (active) return inspection.close();

    const remembered = parts.find(({ group }) => group.id === inspection.lastGroupId);
    inspection.open((remembered ?? parts[0]).group.id, trigger);
  }

  return (
    <>
      <g transform={`rotate(${angle})`} pointerEvents="none" aria-hidden="true">
        <defs>
          <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="484">
            <stop offset={well / 484} stopColor={color} stopOpacity=".68" />
            <stop offset=".63" stopColor={color} />
            <stop offset="1" stopColor={color} />
          </radialGradient>
        </defs>
        <path
          d={band(compact ? well : rim, 484, span - 0.45, 0)}
          fill={'url(#' + id + ')'}
          opacity={active ? 0.59 : 0.48}
        />
        <path
          d={`M0 -${well + 9}V-483`}
          transform={`rotate(${-span / 2})`}
          stroke={accent}
          strokeWidth="1.15"
          opacity=".37"
        />
      </g>
      <Target
        tier="family"
        label={label}
        id={family.id}
        angle={angle}
        active={active}
        activate={inspection ? inspect : undefined}
      >
        <path
          d={band(split, rim, span - 0.45, 0)}
          fill={active ? accent : color}
          fillOpacity={active ? 1 : 0}
        />
        <g
          fontFamily="var(--tt-font-heading)"
          fill={active ? 'var(--tt-color-panel)' : 'var(--tt-color-ink)'}
        >
          <FamilyName
            label={label}
            radius={(split + rim) / 2}
            angle={angle}
            span={span}
            compact={compact}
          />
        </g>
      </Target>
    </>
  );
}

function Subgroup({ chart, part, position }: PartProps) {
  const { group, angle, span, leaves } = part;
  const { layout, choices, inspection } = chart;
  const { compact, well, split } = layout;
  const color = position.family.getColor();
  const label = group.label(chart.language);
  const active = inspection?.groupId === group.id;
  const marked = compact && leaves.some(({ node }) => choices.selected.includes(node.id));

  function inspect(trigger: SVGGElement) {
    if (active) inspection?.close();
    else inspection?.open(group.id, trigger);
  }

  return (
    <Target
      tier="group"
      angle={angle}
      label={label}
      id={group.id}
      active={active}
      activate={inspection ? inspect : undefined}
    >
      <path
        d={band(well, split, span - 0.04, 0)}
        fill={active ? color : group.getColor()}
        fillOpacity={active ? 0.78 : 0.17}
      />
      <g fill="var(--tt-color-ink)">
        <Radial
          label={label}
          radius={compact ? (well + split) / 2 : split - 10}
          centered={compact}
          angle={angle}
          size={compact ? 29 : 15.65}
          room={split - well - (compact ? 36 : 24)}
          bold={active}
        />
        {marked && <circle cy={-well - 11} r={5} fill={deep(color)} />}
      </g>
    </Target>
  );
}

function Choices({ chart, part, position }: PartProps) {
  const color = position.family.getColor();
  return part.leaves.map(({ node, span, angle }) => {
    const active = chart.choices.selected.includes(node.id);
    return (
      <Note key={node.id} chart={chart} node={node} angle={angle}>
        <path
          d={band(313, 483, span - 0.02, 0)}
          fill={active ? color : part.group.getColor()}
          fillOpacity={active ? 0.68 : 0}
        />
        <g fill="var(--tt-color-ink)">
          <Radial
            label={node.label(chart.language)}
            radius={472}
            angle={angle}
            size={16.8}
            room={150}
            bold={active}
          />
        </g>
        {active && <circle cy={-478} r="3.1" fill={deep(color)} />}
      </Note>
    );
  });
}

export function Sectors({ chart, position }: FamilyProps) {
  const { compact, well, split } = chart.layout;
  const sections = position.parts.map((part, index) => (
    <g key={part.group.id}>
      {!compact && index > 0 && (
        <path
          transform={`rotate(${part.angle - part.span / 2})`}
          d={`M0 -${well + 8}V-${split - 5}`}
          stroke={deep(position.family.getColor())}
          strokeWidth=".85"
          opacity=".23"
          pointerEvents="none"
        />
      )}
      <Subgroup chart={chart} position={position} part={part} />
      {!compact && <Choices chart={chart} position={position} part={part} />}
    </g>
  ));

  return (
    <g>
      <Family chart={chart} position={position} />
      {sections}
    </g>
  );
}
