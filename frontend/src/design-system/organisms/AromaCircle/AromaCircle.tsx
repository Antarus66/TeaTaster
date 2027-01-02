import type { ProfileGroup } from '@/shared/types/profile';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { layout, type Aroma, type AromaTree, type FamilyDrawing } from '@/shared/models/wheel';

import type { WheelEdition } from '@/shared/types/wheel';
import { drawing, useAppearance } from '@/design-system/profile/styles/appearance';
import { useWheelFocus } from '@/design-system/wheels/interaction/useWheelFocus';
import { wheelPresentation } from '@/design-system/organisms/AromaCircle/categories/presentation';
import { useWheelTouch } from '@/design-system/wheels/interaction/useWheelTouch';
import { faces, wheelViewBox } from '@/design-system/wheels/rendering/faces';
import { fanGeometry } from '@/design-system/wheels/rendering/Illustrated/art/geometry';
import { useIntensity, type Editor } from '@/design-system/wheels/interaction/useIntensity';

import { AromaDialog } from '@/design-system/wheels/designs/InkCurrents/wheel/AromaDialog/AromaDialog';
import { useInkGroup } from '@/design-system/wheels/designs/InkCurrents/wheel/AromaDialog/useInkGroup';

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
  pickProjected?: boolean;
  infusion?: ProfileGroup;
  fanOpening?: number;
  selected?: string[];
  intensity?: Editor;
};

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
  const { outer } = model;
  const { style, face: variant } = useAppearance();
  const visibleStyle = preview ? (drawing(props.previewEdition, 'live') ?? 'classic') : style;
  const {
    motif,
    drawing: face,
    compact,
    inkBands,
    destination,
  } = wheelPresentation(visibleStyle, width, {
    ...props,
    face: props.face ?? variant,
  });
  const inert = !!(props.locked || (projection && !props.pickProjected) || props.miniature);
  const dialog = destination === 'dialog';
  const ink = useInkGroup(aromaTree, dialog);
  const editor = useIntensity(outer, dialog ? undefined : intensity, 'body', width);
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
  const focus = useWheelFocus(compact, inkBands ? outer : undefined, ink.lastChoice);
  const opening = props.fanOpening ?? (projection ? 1 : 0);
  const fan = motif === 'mountain' && opening < 1 ? fanGeometry(opening) : undefined;
  const dimensions = {
    width,
    height: width,
    '--fan-start': fan && `from ${fan.start}deg`,
    '--fan-sweep': fan && `${fan.sweep}deg`,
    '--fan-hinge': fan && `${50 + fan.hinge / 10}%`,
  };
  const identity = face === 'flowing' ? 'flowing' : motif;
  const Face = faces[identity];
  const viewBox = wheelViewBox(visibleStyle, identity, projection);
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
      data-editable={!!intensity && !dialog}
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
        <Face
          tree={aromaTree}
          model={model}
          choices={choices}
          compact={compact}
          mini={props.miniature}
          projection={projection}
          intensity={intensity}
          inkBands={inkBands ? { open: dialog ? ink.open : undefined } : undefined}
          destination={destination}
          infusion={props.infusion}
          fanOpening={props.fanOpening}
        />
      </svg>
      {editor.overlay}
      {ink.group && (
        <AromaDialog
          group={ink.group}
          selected={selected}
          onPick={choices.onPick}
          intensity={intensity}
          infusion={props.infusion}
          remember={ink.remember}
          close={ink.close}
        />
      )}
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
