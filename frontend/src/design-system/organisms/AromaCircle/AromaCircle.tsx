import React, { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { layout, type Aroma, type AromaTree } from '@/domain/wheel';

import { ChoiceRing } from '@/design-system/organisms/AromaCircle/ChoiceRing';
import { band, rimRadius } from '@/design-system/organisms/AromaCircle/geometry';
import { ArcLabel } from '@/design-system';
import { categoryLabel, lowerHalf } from '@/design-system/organisms/AromaCircle/labels';
import { useIntensity, type Editor } from '@/design-system/organisms/AromaCircle/useIntensity';

import styles from '@/design-system/organisms/AromaCircle/AromaCircle.module.css';

const outerDividerWidth = 2;
const tipLengths = [90, 57, 77, 46, 68, 86, 53, 74, 50, 83, 62, 88, 59, 75];

type Props = {
  width: number;
  aromaTree: AromaTree;
  onPick?: (a: Aroma) => void;
  preview?: boolean;
  projection?: boolean;
  selected?: string[];
  intensity?: Editor;
};

export default function AromaCircle(props: Props) {
  const { width, aromaTree, onPick, preview, projection, selected = [], intensity } = props;
  const { t, i18n } = useTranslation();
  const { outer, taste, character, spans, levels } = useMemo(() => layout(aromaTree), [aromaTree]);
  const editor = useIntensity(outer, intensity);
  const [hint, setHint] = useState<{ node: Aroma; x: number; y: number }>();

  function showHint(node: Aroma, el: SVGGElement) {
    const wheel = el.ownerSVGElement?.getBoundingClientRect();

    if (!wheel) return;

    const box = el.getBoundingClientRect();
    setHint({
      node,
      x: Math.max(0, Math.min(width - Math.min(width, 210), box.x - wheel.x)),
      y: Math.max(0, box.y - wheel.y - 36),
    });
  }

  const touchTarget = useRef<Element | null>(null);
  const choices = {
    selected,
    onPick,
    onPreview: preview ? showHint : undefined,
    onLeave: preview ? () => setHint(undefined) : undefined,
  };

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

          if (
            target &&
            e.currentTarget.contains(target) &&
            e.target instanceof Node &&
            !target.contains(e.target)
          ) {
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
          <ChoiceRing nodes={outer} ring="outer" {...choices} />
          <ChoiceRing nodes={taste} ring="taste" {...choices} />
          <ChoiceRing nodes={character} ring="character" {...choices} />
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
            {spans
              .filter((span) => !span.depth)
              .map(({ node, start, end }) => {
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
