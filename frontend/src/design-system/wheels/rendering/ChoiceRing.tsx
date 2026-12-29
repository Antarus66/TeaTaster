import { useTranslation } from 'react-i18next';

import type { Aroma } from '@/shared/models/wheel';

import { ArcLabel } from '@/design-system';
import { tokens } from '@/design-system/tokens';
import { lowerHalf } from '@/design-system/organisms/AromaCircle/labels';
import {
  band,
  choiceGeometry,
  ringLayout,
  type Ring,
} from '@/design-system/organisms/AromaCircle/geometry';

import styles from '@/design-system/organisms/AromaCircle/AromaCircle.module.css';

type RingProps = {
  nodes: Aroma[];
  Mark?: React.ComponentType<MarkProps>;
  miniature?: boolean;
  ring: Ring;
  selected: string[];
  onPick?: (node: Aroma) => void;
  onPreview?: (node: Aroma, element: SVGGElement) => void;
  onLeave?: () => void;
};

export function ChoiceRing({
  nodes,
  ring,
  selected,
  Mark = ChoiceMark,
  miniature,
  onPick,
  onPreview,
  onLeave,
}: RingProps) {
  const { t, i18n } = useTranslation();
  const layout = ringLayout(ring, nodes.length);

  return nodes.map((node, index) => {
    const label = node.label(i18n.language);
    const active = selected.includes(node.id);
    const geometry = choiceGeometry(layout, index, label, active);

    const previewChoice = onPreview
      ? (event: React.SyntheticEvent<SVGGElement>) => onPreview(node, event.currentTarget)
      : undefined;

    const pickWithKey = (event: React.KeyboardEvent<SVGGElement>) => {
      if (['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        onPick?.(node);
      }
    };

    const pickChoice = () => onPick?.(node);

    return (
      <g
        key={node.id}
        data-selected={active}
        data-color={node.getColor()}
        onMouseEnter={previewChoice}
        onFocus={previewChoice}
        onBlur={onLeave}
        onMouseLeave={onLeave}
        data-id={node.id}
        data-ring={ring}
        transform={`rotate(${geometry.angle})`}
        role={onPick ? 'button' : 'img'}
        aria-label={!onPick && active ? t('ui.selected', { label }) : label}
        tabIndex={onPick ? 0 : undefined}
        aria-pressed={onPick ? active : undefined}
        onKeyDown={pickWithKey}
        onClick={pickChoice}
      >
        <Mark
          node={node}
          label={label}
          active={active}
          layout={layout}
          geometry={geometry}
          miniature={miniature}
        />
      </g>
    );
  });
}

export type MarkProps = {
  miniature?: boolean;
  node: Aroma;
  label: string;
  active: boolean;
  layout: ReturnType<typeof ringLayout>;
  geometry: ReturnType<typeof choiceGeometry>;
};

function ChoiceMark({ node, label, active, layout, geometry }: MarkProps) {
  const { ring, spacing } = layout;
  const { sector, tangent } = geometry;

  const rings =
    tangent &&
    [370, 430].map((r) => <path key={r} d={band(1, spacing - 1, r, r + 2)} fill="currentColor" />);

  return (
    <>
      <path
        d={sector}
        fill={ring === 'outer' ? node.getColor() : 'transparent'}
        fillOpacity=".86"
      />
      {ring === 'outer' && (
        <path
          d="M0 -663 V-930"
          transform={`rotate(${-spacing / 2})`}
          stroke="currentColor"
          strokeWidth="1.45"
        />
      )}
      {rings}
      <path
        className={styles.emphasis}
        d={sector}
        stroke="var(--tt-wheel-border)"
        strokeWidth="3"
        fill="var(--tt-wheel-highlight)"
        fillOpacity=".32"
        pointerEvents="none"
      />
      <ChoiceLabel label={label} geometry={geometry} active={active} inside={layout.inside} />
    </>
  );
}

function ChoiceLabel({
  label,
  geometry,
  active,
  inside,
}: Pick<MarkProps, 'label' | 'geometry' | 'active'> & { inside: number }) {
  const { angle, tangent, flip, size, length } = geometry;
  const weight = active ? tokens.weight.wheelSelected : tokens.weight.wheelChoice;

  return tangent ? (
    <ArcLabel
      label={label}
      radius={400}
      reverse={lowerHalf(angle)}
      length={length}
      size={size}
      weight={weight}
    />
  ) : (
    <text
      transform={`rotate(-90) translate(${inside + 12} 0) rotate(${flip ? 180 : 0})`}
      textAnchor={flip ? 'end' : 'start'}
      dominantBaseline="central"
      fontSize={size}
      fontWeight={weight}
      textLength={length}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
}
