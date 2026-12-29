import { band } from '@/design-system/wheels/designs/GlazedCup/Minimalist/band';
import { deep } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import type { Drawing, Wedge } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import { citrusInk } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/print/ink';
import { Print } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/print/Print';
import { Radial } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/labels/Radial';
import { wheelSize } from '@/shared/models/profile';

// The disk transform converts the entire 968-unit print to wheelSize model units.
const reach = (208 * 968) / wheelSize;
const guides = [1, 2, 3, 4, 5].map((level) => (
  <circle
    key={level}
    data-strength-ring={level}
    fill="none"
    r={(level * reach) / 5}
    stroke={citrusInk.guide}
    strokeWidth={level === 5 ? 1.15 : 0.82}
    opacity={level === 5 ? 0.47 : 0.28}
  />
));

function WedgeMarks({ chart, position }: { chart: Drawing; position: Wedge }) {
  const { family, parts, angle, span } = position;
  const color = family.getColor();
  const accent = deep(color);
  const marks = parts.flatMap(({ group, leaves }) =>
    leaves.map(({ node, span, angle }) => {
      const active = chart.choices.selected.includes(node.id);
      return (
        <g key={node.id} transform={`rotate(${angle})`}>
          {active && (
            <path d={band(315, 483, span - 0.05, 0)} fill={group.getColor()} opacity=".77" />
          )}
          {active && <path d={band(309, 316, span - 0.05, 0)} fill={accent} />}
          <g data-rim-label={active} fill={active ? 'var(--tt-color-ink)' : 'var(--tt-color-soft)'}>
            <Radial
              label={node.label(chart.language)}
              radius={472}
              angle={angle}
              size={active ? 17.2 : 15.9}
              room={144}
              bold={active}
            />
          </g>
        </g>
      );
    }),
  );

  return (
    <>
      <g transform={`rotate(${angle})`}>
        <path d={band(319, 484, span - 0.45, 0)} fill={color} opacity=".35" />
        <path d="M0 -313V-483" stroke={accent} opacity=".43" transform={`rotate(${-span / 2})`} />
      </g>
      {marks}
    </>
  );
}

export function Plate(chart: Drawing) {
  const marks = chart.layout.families.map((position) => (
    <WedgeMarks key={position.family.id} chart={chart} position={position} />
  ));

  return (
    <g pointerEvents="none" aria-hidden="true" data-citrus-plate="">
      <Print radius={51} projection />
      {guides}
      {marks}
    </g>
  );
}
