import type { ProfileGroup } from '@/shared/types/profile';
import React, { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { layout, type Aroma, type AromaTree, type FamilyDrawing } from '@/shared/models/wheel';

import type { WheelEdition } from '@/shared/types/wheel';
import { drawing, useAppearance } from '@/design-system/profile/styles/appearance';
import { useWheelFocus } from '@/design-system/organisms/AromaCircle/categories/useWheelFocus';
import { wheelPresentation } from '@/design-system/organisms/AromaCircle/categories/presentation';
import { Shino } from '@/design-system/organisms/AromaCircle/Shino/Shino';
import { Minimalist } from '@/design-system/organisms/AromaCircle/Minimalist/Minimalist';
import { Citrus } from '@/design-system/organisms/AromaCircle/Citrus/Citrus';
import { Flowing } from '@/design-system/organisms/AromaCircle/Flowing/Flowing';
import { Illustrated } from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated';
import { fanGeometry } from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import { ChoiceRing } from '@/design-system/organisms/AromaCircle/ChoiceRing';
import { band, outerDividerWidth, rimRadius } from '@/design-system/organisms/AromaCircle/geometry';
import { CategoryBands } from '@/design-system/organisms/AromaCircle/categories/CategoryBands';
import { FamilyLabels } from '@/design-system/organisms/AromaCircle/categories/FamilyLabels';
import { useIntensity, type Editor } from '@/design-system/organisms/AromaCircle/useIntensity';

import styles from '@/design-system/organisms/AromaCircle/AromaCircle.module.css';

type Props = {
  width: number;
  aromaTree: AromaTree;
  onPick?: (a: Aroma) => void;
  preview?: boolean;
  previewEdition?: WheelEdition;
  miniature?: boolean;
  face?: FamilyDrawing;
  locked?: boolean;
  projection?: boolean;
  infusion?: ProfileGroup;
  fanOpening?: number;
  selected?: string[];
  intensity?: Editor;
};

// A phone can retarget taps between adjacent narrow leaves. Keep the original SVG target.
function useWheelTouch() {
  const touchTarget = useRef<Element | null>(null);

  const rememberTouch = (e: React.PointerEvent<SVGSVGElement>) => {
    touchTarget.current =
      e.pointerType === 'touch'
        ? (document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest('[data-ring],[data-category],[data-tier]') ?? null)
        : null;
  };

  const clearTouch = () => {
    touchTarget.current = null;
  };

  const redirectClick = (e: React.MouseEvent<SVGSVGElement>) => {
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
  };

  return { rememberTouch, clearTouch, redirectClick };
}

const noSelection: string[] = [];

export default function AromaCircle(props: Props) {
  const {
    width,
    aromaTree,
    onPick,
    preview,
    projection,
    selected = noSelection,
    intensity,
  } = props;
  const { t, i18n } = useTranslation();
  const model = useMemo(() => layout(aromaTree), [aromaTree]);
  const { outer, taste, character, spans, levels } = model;
  const { style, face: variant } = useAppearance();
  const visibleStyle = preview ? (drawing(props.previewEdition, 'live') ?? 'classic') : style;
  const {
    motif,
    drawing: face,
    compact,
    destination,
  } = wheelPresentation(visibleStyle, width, {
    ...props,
    face: props.face ?? variant,
  });
  const inert = !!(props.locked || projection || props.miniature);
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

  const touch = useWheelTouch();
  const focus = useWheelFocus(compact);
  const opening = props.fanOpening ?? (projection ? 1 : 0);
  const fan = motif === 'mountain' && opening < 1 ? fanGeometry(opening) : undefined;
  const dimensions = {
    width,
    height: width,
    '--fan-start': fan && `from ${fan.start}deg`,
    '--fan-sweep': fan && `${fan.sweep}deg`,
    '--fan-hinge': fan && `${50 + fan.hinge / 10}%`,
  };
  const viewBox =
    motif === 'cloudy-mountains' || motif === 'shino'
      ? '-494 -494 988 988'
      : motif === 'citrus'
        ? projection
          ? '-484 -484 968 968'
          : '-494 -494 988 988'
        : motif === 'classic'
          ? '-1060 -1060 2120 2120'
          : motif === 'minimalist' && !face
            ? '-510 -510 1020 1020'
            : '-500 -500 1000 1000';
  const choices = {
    selected,
    onPick: inert ? undefined : onPick,
    onPreview: preview ? showHint : undefined,
    onLeave: preview ? () => setHint(undefined) : undefined,
  };

  return (
    <div
      className={styles.chartAnchor}
      inert={props.locked}
      data-interactive={!inert}
      data-editable={!!intensity}
      data-projection={projection}
      data-fan-mask={fan ? true : undefined}
      style={dimensions}
      {...editor.handlers}
    >
      <svg
        width={width}
        height={width}
        viewBox={viewBox}
        data-artwork={motif}
        data-flowing={face === 'flowing' || undefined}
        data-aroma-wheel=""
        tabIndex={inert ? undefined : -1}
        {...focus}
        aria-label={t('ui.wheel')}
        onPointerDown={touch.rememberTouch}
        onPointerCancel={touch.clearTouch}
        onClickCapture={touch.redirectClick}
      >
        {face === 'flowing' || motif === 'cloudy-mountains' ? (
          <Flowing
            inspect={destination === 'list' || destination === 'center'}
            face={motif === 'cloudy-mountains' ? motif : 'flowing'}
            tree={aromaTree}
            compact={compact}
            choices={choices}
            miniature={props.miniature}
            projection={projection}
          />
        ) : motif === 'shino' ? (
          <Shino
            key={aromaTree.children[0]?.id}
            tree={aromaTree}
            compact={compact}
            projection={projection}
            miniature={props.miniature}
            intensity={intensity}
            {...choices}
          />
        ) : motif === 'citrus' ? (
          <Citrus
            inspect={destination === 'list'}
            tree={aromaTree}
            compact={compact}
            choices={choices}
            miniature={props.miniature}
            projection={projection}
          />
        ) : motif === 'minimalist' ? (
          <Minimalist model={model} choices={choices} miniature={props.miniature} />
        ) : motif !== 'classic' ? (
          <Illustrated
            tree={aromaTree}
            selected={selected}
            onPick={choices.onPick}
            inspectFan={destination === 'fan'}
            motif={motif}
            infusion={props.infusion}
            projection={projection}
            fanOpening={props.fanOpening}
          />
        ) : (
          <>
            <g>
              {character.length > 0 && (
                <path fill="var(--tt-wheel-blush)" opacity=".58" d={band(180, 360, 122, 326)} />
              )}
              <CategoryBands spans={spans} levels={levels} />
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
            {projection && <FamilyLabels spans={spans} selected={selected} />}
          </>
        )}
      </svg>
      {editor.overlay}
      {hint && (
        <span
          className={`hint ${styles.hint}`}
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
