import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import type { Aroma } from '@/shared/models/wheel';

import { IntensitySlider } from '@/design-system/molecules/selections/IntensitySlider/IntensitySlider';
import type { Intensity, IntensityHandle, SliderPosition } from '@/design-system/contracts';
import { intensityLabel, strengthLabels } from '@/design-system/labels/intensity';

import styles from '@/design-system/organisms/AromaCircle/AromaCircle.module.css';

export type Editor = {
  values?: Record<string, Intensity>;
  change: (id: string, value?: Intensity) => void;
};

const longPressMs = 350;
const cancelPressDistance = 10;
const dismissSliderDistance = 16;

const keyboardStrength: Record<string, Intensity | undefined> = {
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
};

type Anchor = { node: Aroma; x: number; y: number; preview?: SliderPosition };

type Press = {
  pointer: number;
  root: HTMLDivElement;
  x: number;
  y: number;
  timer: number;
  open: boolean;
};

const strengthTarget = '[data-ring="outer"], [data-strength-id]';

function outerLeaf(target: Element, outer: Aroma[]) {
  const data = target.closest<SVGElement | HTMLElement>(strengthTarget)?.dataset;
  const id = data?.strengthId ?? data?.id;
  return id && outer.find((node) => node.id === id);
}

function useSliderDismissal(
  enabled: boolean,
  popup: React.RefObject<HTMLDivElement | null>,
  close: () => void,
  release: () => void,
) {
  const dismissal = useRef<PointerEvent | null>(null);

  useEffect(() => {
    if (!enabled) return;

    function outside(e: PointerEvent) {
      dismissal.current = null;

      if (popup.current && e.target instanceof Node && !popup.current.contains(e.target)) {
        dismissal.current = e;
        close();
      }
    }

    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }

    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key);
    window.addEventListener('resize', close);
    window.visualViewport?.addEventListener('resize', close);
    window.addEventListener('blur', close);

    return () => {
      release();
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', close);
      window.visualViewport?.removeEventListener('resize', close);
      window.removeEventListener('blur', close);
    };
  }, [enabled, popup, close, release]);

  return dismissal;
}

function useSliderPosition(anchor?: Anchor) {
  const popup = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const panel = popup.current;

    if (!panel || !anchor) return;

    const { width, height } = panel.getBoundingClientRect();
    const clamp = (n: number, max: number) => Math.max(8, Math.min(n, max - 8));
    panel.style.left = clamp(anchor.x - width / 2, window.innerWidth - width) + 'px';
    const y = anchor.y >= height + 22 ? anchor.y - height - 14 : anchor.y + 14;
    panel.style.top = clamp(y, window.innerHeight - height) + 'px';
  }, [anchor]);

  return popup;
}

export function useIntensity(
  outer: Aroma[],
  editor?: Editor,
  placement: 'body' | 'dialog' = 'body',
) {
  const { t, i18n } = useTranslation();
  const [anchor, show] = useState<Anchor>();
  const [message, announce] = useState('');
  const press = useRef<Press | undefined>(undefined);
  const popup = useSliderPosition(anchor);
  const slider = useRef<IntensityHandle>(null);
  const suppress = useRef(false);
  const opener = useRef<SVGElement | HTMLElement | null>(null);

  const release = useCallback(() => {
    const current = press.current;

    if (!current) return;

    press.current = undefined;
    window.clearTimeout(current.timer);

    if (current.root.hasPointerCapture(current.pointer)) {
      current.root.releasePointerCapture(current.pointer);
    }
  }, []);

  const close = useCallback(() => {
    release();
    show(undefined);

    if (popup.current?.contains(document.activeElement)) {
      opener.current?.focus({ preventScroll: true });
    }
  }, [release, popup]);

  const enabled = !!editor;

  const dismissal = useSliderDismissal(enabled, popup, close, release);

  function commit(node: Aroma, value?: Intensity) {
    editor?.change(node.id, value);
    const aroma = node.label(i18n.language);
    const strength = intensityLabel(t, value);
    announce(strength ? aroma + ' · ' + strength.label : t('ui.intensityReset', { aroma }));
    close();
  }

  const handlers: React.HTMLAttributes<HTMLDivElement> = {
    onPointerDownCapture(e) {
      if (e.target instanceof Node && popup.current?.contains(e.target)) return;

      if (dismissal.current === e.nativeEvent) {
        suppress.current = true;
        return;
      }

      if (!e.isPrimary || e.button !== 0) {
        close();
        return;
      }

      suppress.current = false;
      release();
      const { clientX: x, clientY: y, pointerId, currentTarget: root } = e;
      const hit = document.elementFromPoint(x, y);

      if (!hit || !root.contains(hit)) return;

      const node = outerLeaf(hit, outer);

      if (!node) return;

      opener.current = hit.closest(strengthTarget);
      const timer = window.setTimeout(() => {
        const current = press.current;

        if (!current || !root.isConnected) return;

        current.open = true;
        suppress.current = true;
        root.setPointerCapture(pointerId);
        show({ node, x, y });
      }, longPressMs);
      press.current = { pointer: pointerId, root, x, y, timer, open: false };
    },

    onPointerMove(e) {
      const current = press.current;

      if (!current || current.pointer !== e.pointerId) return;

      if (!current.open) {
        if (Math.hypot(e.clientX - current.x, e.clientY - current.y) > cancelPressDistance) {
          release();
        }

        return;
      }

      const preview = slider.current?.at(e.clientX, e.clientY);
      show((a) => (a && a.preview !== preview ? { ...a, preview } : a));
    },

    onPointerLeave() {
      if (!press.current?.open) release();
    },

    onPointerUp(e) {
      const current = press.current;

      if (!current || current.pointer !== e.pointerId) return;

      release();

      if (!current.open || !anchor) return;

      const n = slider.current?.at(e.clientX, e.clientY);

      if (n !== undefined) {
        commit(anchor.node, n || undefined);
      } else if (Math.hypot(e.clientX - current.x, e.clientY - current.y) > dismissSliderDistance) {
        close();
      } else {
        show({ ...anchor, preview: undefined });
        slider.current?.focus();
      }
    },

    onPointerCancel: close,

    onContextMenu(e) {
      if (press.current || anchor) e.preventDefault();
    },

    onMouseDownCapture(e) {
      // The compatibility mouse press after touchend would steal focus from the range.
      if (
        suppress.current &&
        popup.current &&
        e.target instanceof Node &&
        !popup.current.contains(e.target)
      ) {
        e.preventDefault();
      }
    },

    onClickCapture(e) {
      if (suppress.current && e.detail) {
        suppress.current = false;
        e.stopPropagation();
      }
    },

    onKeyDownCapture(e) {
      // Escape dismisses the inner slider before the surrounding dialog.
      if (placement === 'dialog' && anchor && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }

      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat || !/^[0-5]$/.test(e.key)) {
        return;
      }

      if (!(e.target instanceof Element) || !e.currentTarget.contains(e.target)) return;

      const node = outerLeaf(e.target, outer);

      if (!node) return;

      e.preventDefault();
      // Zero clears the recorded strength.
      commit(node, keyboardStrength[e.key]);
    },
  };

  const commitIntensity = (value: Intensity | undefined) => {
    if (anchor) commit(anchor.node, value);
  };

  const control = anchor && editor && (
    <div className={styles.popup} ref={popup} data-intensity-popup="">
      <IntensitySlider
        ref={slider}
        label={t('ui.intensityFor', { aroma: anchor.node.label(i18n.language) })}
        labels={strengthLabels(t)}
        value={editor.values?.[anchor.node.id]}
        preview={anchor.preview}
        onChange={commitIntensity}
        onCancel={close}
      />
    </div>
  );

  return {
    handlers: editor ? handlers : undefined,
    overlay: editor && (
      <>
        <span className={styles.announcement} aria-live="polite">
          {message}
        </span>
        {control && (placement === 'dialog' ? control : createPortal(control, document.body))}
      </>
    ),
  };
}
