import React, { useMemo, useRef, useState } from 'react';
import { arc } from 'd3';
import { useTranslation } from 'react-i18next';
import { Aroma, AromaTree } from '../../../models/aroma/AromaTree';
import { layout } from '../../../models/aroma/layout';
import { tokens } from '../../../design-system/tokens';
import { ArcLabel } from '../../../design-system';
import { categoryLabel, lowerHalf } from './labels';
import styles from './AromaCircle.module.css';
import { useIntensity, type Editor } from './useIntensity';

const rad = Math.PI / 180;
const outerDividerWidth = 2;
const rimRadius = 965;
const leafRadius = 980;
const selectedRadius = leafRadius + (leafRadius - rimRadius);
const tipLengths = [90, 57, 77, 46, 68, 86, 53, 74, 50, 83, 62, 88, 59, 75];
function band(start: number, end: number, innerRadius: number, outerRadius: number) {
  return (
    arc()({
      startAngle: start * rad,
      endAngle: end * rad,
      innerRadius,
      outerRadius,
    }) || ''
  );
}

type Props = {
  width: number;
  aromaTree: AromaTree;
  onPick?: (a: Aroma) => void;
  preview?: boolean;
  projection?: boolean;
  selected?: string[];
  intensity?: Editor;
};
export default function AromaCircle({
  width,
  aromaTree,
  onPick,
  preview,
  projection,
  selected = [],
  intensity,
}: Props) {
  const { t, i18n } = useTranslation();
  const { outer, taste, character, spans, levels } = useMemo(() => layout(aromaTree), [aromaTree]);
  const editor = useIntensity(outer, intensity);
  const [hint, show] = useState<{ node: Aroma; x: number; y: number }>();
  function point(node: Aroma, el: SVGGElement) {
    const box = el.getBoundingClientRect(),
      wheel = el.ownerSVGElement!.getBoundingClientRect();
    show({
      node,
      x: Math.max(0, Math.min(width - Math.min(width, 210), box.x - wheel.x)),
      y: Math.max(0, box.y - wheel.y - 36),
    });
  }
  const touchTarget = useRef<Element | null>(null);
  function choices(nodes: Aroma[], ring: 'outer' | 'taste' | 'character') {
    const spacing = 360 / nodes.length;
    const [inside, outside, offset] =
      ring === 'outer'
        ? [665, leafRadius, spacing / 2]
        : ring === 'taste'
          ? [360, 447, 0]
          : [115, 333, spacing / 2];
    return nodes.map((n, i) => {
      const angle = i * spacing + offset;
      const label = n.label(i18n.language);
      const active = selected.includes(n.id);
      const radius = active && ring === 'outer' ? selectedRadius : outside;
      const sector = band(-spacing / 2, spacing / 2, inside, radius);
      const tangent = ring === 'taste';
      const flip = !tangent && angle > 180;
      const size = Math.min(22, spacing * rad * inside * 0.81);
      const weight = active ? tokens.weight.wheelSelected : tokens.weight.wheelChoice;
      const length = Math.min(
        ring === 'outer' ? label.length * 22 * 0.68 : label.length * size * (tangent ? 0.59 : 0.85),
        tangent ? spacing * rad * 385 - 20 : ring === 'outer' ? 247 : 177,
      );
      return (
        <g
          key={n.id}
          data-selected={active}
          onMouseEnter={preview ? (e) => point(n, e.currentTarget) : undefined}
          onFocus={preview ? (e) => point(n, e.currentTarget) : undefined}
          onBlur={preview ? () => show(undefined) : undefined}
          onMouseLeave={preview ? () => show(undefined) : undefined}
          data-id={n.id}
          data-ring={ring}
          transform={`rotate(${angle})`}
          role={onPick ? 'button' : 'img'}
          aria-label={!onPick && active ? t('ui.selected', { label }) : label}
          tabIndex={onPick ? 0 : undefined}
          aria-pressed={onPick ? active : undefined}
          onKeyDown={(event) => {
            if (['Enter', ' '].includes(event.key)) {
              event.preventDefault();
              onPick?.(n);
            }
          }}
          onClick={() => onPick?.(n)}
        >
          <path
            d={sector}
            fill={ring === 'outer' ? n.getColor() : 'transparent'}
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
          {tangent &&
            [370, 430].map((r) => (
              <path key={r} d={band(1, spacing - 1, r, r + 2)} fill="currentColor" />
            ))}
          <path
            className={styles.emphasis}
            d={sector}
            stroke="var(--tt-wheel-border)"
            strokeWidth="3"
            fill="var(--tt-wheel-highlight)"
            fillOpacity=".32"
            pointerEvents="none"
          />
          {tangent ? (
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
          )}
        </g>
      );
    });
  }
  return (
    <div
      className={styles.chartAnchor}
      data-editable={!!intensity}
      data-projection={projection}
      style={{ width, height: width }}
      {...editor.handlers}
    >
      <svg
        width={width}
        height={width}
        viewBox="-1060 -1060 2120 2120"
        data-aroma-wheel=""
        aria-label={t('ui.wheel')}
        onPointerDown={(e) => {
          // A phone can retarget taps between adjacent narrow leaves.
          touchTarget.current =
            e.pointerType === 'touch'
              ? (document
                  .elementFromPoint(e.clientX, e.clientY)
                  ?.closest('[data-ring],[data-category]') ?? null)
              : null;
        }}
        onPointerCancel={() => {
          touchTarget.current = null;
        }}
        onClickCapture={(e) => {
          const target = touchTarget.current;
          touchTarget.current = null;
          if (!e.detail) return;
          if (target && e.currentTarget.contains(target) && !target.contains(e.target as Node)) {
            e.stopPropagation();
            target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          }
        }}
      >
        <g>
          {character.length > 0 && (
            <path fill="var(--tt-wheel-blush)" opacity=".58" d={band(180, 360, 122, 326)} />
          )}
          {[...spans]
            .sort((a, b) => a.depth - b.depth)
            .map(({ node, start, end, depth }, index) => {
              const angle = (start + end) / 2;
              const dividerEnd = depth ? 665 : rimRadius + tipLengths[index % tipLengths.length];
              const inner = depth ? 530 + ((depth - 1) * 135) / levels : 450;
              const outerRadius = depth ? inner + 135 / levels : 530;
              const label = node.label(i18n.language);
              return (
                <g key={node.id} data-category={node.id} role="img" aria-label={label}>
                  <path
                    d={band(start, end, inner, 665)}
                    fill={node.getColor()}
                    fillOpacity={depth && !node.color ? 0 : 0.86}
                  />
                  <path d={band(start, end, inner, inner + 2)} fill="currentColor" />
                  <path
                    transform={`rotate(${start})`}
                    d={`M0 -${inner} V-${dividerEnd}`}
                    stroke="currentColor"
                    strokeWidth={depth ? 1 : outerDividerWidth}
                  />
                  <ArcLabel
                    label={label}
                    rotation={angle}
                    reverse={lowerHalf(angle)}
                    {...categoryLabel(inner, outerRadius, end - start, depth, label)}
                  />
                </g>
              );
            })}
          {choices(outer, 'outer')}
          {choices(taste, 'taste')}
          {choices(character, 'character')}
          <circle
            r={rimRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeDasharray="5 2"
            pointerEvents="none"
          />
          <g aria-hidden="true">
            <rect x="-68" y="-68" width="136" height="136" fill="transparent" />
            <path
              d="M-10 50 L13 -65 M-48 40 L32 -27 M-42 -5 L64 8 M-49 -36 L32 24 M-12 -32 L21 56"
              stroke="currentColor"
              strokeWidth={outerDividerWidth}
              strokeLinecap="round"
            />
          </g>
        </g>
        {projection && (
          <g className={styles.families}>
            {spans.filter((span) => !span.depth).map(({ node, start, end }) => {
              const angle = (start + end) / 2;
              const label = node.label(i18n.language);
              const active = node.leaves().some((leaf) => selected.includes(leaf.id));
              return (
                <g key={node.id} data-family={node.id}>
                  <path
                    d={band(start, end, 586, 665)}
                    fill={node.getColor()}
                    fillOpacity={active ? 0.86 : 0.33}
                    stroke="currentColor"
                    strokeOpacity=".64"
                    strokeWidth="1.5"
                  />
                  <ArcLabel
                    label={label}
                    rotation={angle}
                    reverse={lowerHalf(angle)}
                    {...categoryLabel(586, 665, end - start, 0, label)}
                  />
                </g>
              );
            })}
          </g>
        )}
      </svg>
      {editor.overlay}
      {hint && (
        <span
          className="hint"
          style={{
            left: Math.min(hint.x, Math.max(0, width - 210)),
            top: Math.min(hint.y, Math.max(0, width - 42)),
          }}
        >
          {hint.node.label(i18n.language)} · {t('ui.tap')}
        </span>
      )}
    </div>
  );
}
