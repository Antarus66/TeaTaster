import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import type { Aroma } from '@/shared/models/wheel';
import { IntensitySlider } from '@/design-system/molecules/selections/IntensitySlider/IntensitySlider';
import type { Intensity, IntensityHandle, SliderPosition } from '@/design-system/contracts';
import { intensityLabel, strengthLabels } from '@/design-system/labels/intensity';
import styles from '@/design-system/organisms/AromaCircle/AromaCircle.module.css';

export type Editor = {
  mode?: 'on-pick' | 'on-hold';
  values?: Record<string, Intensity>;
  change: (id: string, value?: Intensity) => void;
};

type Anchor = {
  node: Aroma;
  opener: SVGElement | HTMLElement;
  wheel: SVGSVGElement | null;
  x: number;
  y: number;
  preview?: SliderPosition;
};
const strengthTarget = '[data-ring="outer"], [data-strength-id]';

function outerLeaf(target: Element, outer: Aroma[]) {
  const opener = target.closest<SVGElement | HTMLElement>(strengthTarget);
  const id = opener?.dataset.strengthId ?? opener?.dataset.id;
  const node = id && outer.find((choice) => choice.id === id);
  return node && opener ? { node, opener } : undefined;
}

export function useIntensity(
  outer: Aroma[],
  editor?: Editor,
  placement: 'body' | 'dialog' = 'body',
  size?: number,
) {
  const { t, i18n } = useTranslation();
  const [anchor, show] = useState<Anchor>();
  const [message, announce] = useState('');
  const popup = useRef<HTMLDivElement>(null);
  const slider = useRef<IntensityHandle>(null);
  const sliderFocused = useRef(false);
  const press = useRef<
    | {
        pointer: number;
        x: number;
        y: number;
        timer: number;
        opened: boolean;
        root: HTMLDivElement;
      }
    | undefined
  >(undefined);
  const suppress = useRef(false);
  const mode = editor?.mode ?? 'on-pick';

  const cancelPress = useCallback(() => {
    window.clearTimeout(press.current?.timer);
    press.current = undefined;
  }, []);

  const [previousMode, setPreviousMode] = useState(mode);

  if (previousMode !== mode) {
    setPreviousMode(mode);

    if (anchor) show(undefined);
  }

  useEffect(() => {
    cancelPress();
  }, [mode, cancelPress]);

  useEffect(() => cancelPress, [cancelPress]);
  const [previousSize, setPreviousSize] = useState(size);
  const [restore, setRestore] = useState<Anchor>();

  const close = useCallback((restoreFocus = false) => {
    show((current) => {
      if (restoreFocus) current?.opener.focus({ preventScroll: true });

      return undefined;
    });
  }, []);

  if (previousSize !== size) {
    setPreviousSize(size);
    setRestore(anchor);

    if (anchor) show(undefined);
  }

  useLayoutEffect(() => {
    if (!restore || !sliderFocused.current) return;

    if (restore.opener.isConnected) restore.opener.focus({ preventScroll: true });

    if (document.activeElement !== restore.opener && restore.wheel?.isConnected) {
      const choices = restore.wheel.querySelectorAll<SVGElement>('[role=button]');
      const replacement = Array.from(choices).find(
        (choice) =>
          choice.dataset.id === restore.node.id ||
          choice.dataset.category === restore.node.parent.id,
      );
      (replacement ?? restore.wheel).focus({ preventScroll: true });
    }

    sliderFocused.current = false;
  }, [restore]);

  useLayoutEffect(() => {
    const panel = popup.current;

    if (!panel || !anchor) return;

    const { width, height } = panel.getBoundingClientRect();
    const clamp = (n: number, max: number) => Math.max(8, Math.min(n, max - 8));
    panel.style.left = clamp(anchor.x - width / 2, window.innerWidth - width) + 'px';
    const y = anchor.y >= height + 22 ? anchor.y - height - 14 : anchor.y + 14;
    panel.style.top = clamp(y, window.innerHeight - height) + 'px';
    slider.current?.focus();
    sliderFocused.current = !!popup.current?.contains(document.activeElement);
  }, [anchor]);

  useEffect(() => {
    if (!anchor) return;

    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !popup.current?.contains(event.target)) {
        sliderFocused.current = false;
        close();
      }
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    }
    function focus(event: FocusEvent) {
      sliderFocused.current =
        event.target instanceof Node && !!popup.current?.contains(event.target);
    }
    const resize = () => close(sliderFocused.current);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key, true);
    document.addEventListener('focusin', focus, true);
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);
    window.addEventListener('blur', resize);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key, true);
      document.removeEventListener('focusin', focus, true);
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
      window.removeEventListener('blur', resize);
    };
  }, [anchor, close]);

  function commit(node: Aroma, value?: Intensity) {
    editor?.change(node.id, value);
    const aroma = node.label(i18n.language);
    const strength = intensityLabel(t, value);
    announce(strength ? aroma + ' · ' + strength.label : t('ui.intensityReset', { aroma }));
    close(true);
  }

  function open(target: Element, x?: number, y?: number) {
    const choice = outerLeaf(target, outer);

    if (!choice) return;

    const bounds = choice.opener.getBoundingClientRect();
    show({
      ...choice,
      wheel: choice.opener instanceof SVGElement ? choice.opener.ownerSVGElement : null,
      x: x || bounds.left + bounds.width / 2,
      y: y || bounds.top + bounds.height / 2,
    });
  }

  const handlers: React.HTMLAttributes<HTMLDivElement> = {
    onPointerDownCapture(event) {
      if (mode !== 'on-hold' || !event.isPrimary || event.button !== 0) return;

      if (event.target instanceof Node && popup.current?.contains(event.target)) return;

      cancelPress();
      suppress.current = false;
      const { clientX: x, clientY: y, pointerId, currentTarget } = event;
      const target = document.elementFromPoint(x, y);

      if (!target || !currentTarget.contains(target) || !outerLeaf(target, outer)) return;

      const timer = window.setTimeout(() => {
        if (!press.current || !target.isConnected) return;

        suppress.current = true;
        press.current.opened = true;
        currentTarget.setPointerCapture?.(pointerId);
        open(target, x, y);
      }, 350);
      press.current = { pointer: pointerId, x, y, timer, opened: false, root: currentTarget };
    },
    onPointerMove(event) {
      const current = press.current;

      if (!current || current.pointer !== event.pointerId) return;

      if (!current.opened) {
        if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > 10) cancelPress();

        return;
      }

      const preview = slider.current?.at(event.clientX, event.clientY);
      show((currentAnchor) =>
        currentAnchor && currentAnchor.preview !== preview
          ? { ...currentAnchor, preview }
          : currentAnchor,
      );
    },
    onPointerUp(event) {
      const current = press.current;

      if (!current || current.pointer !== event.pointerId) return;

      cancelPress();

      if (current.root.hasPointerCapture?.(event.pointerId)) {
        current.root.releasePointerCapture(event.pointerId);
      }

      if (!current.opened || !anchor) return;

      const value = slider.current?.at(event.clientX, event.clientY);

      if (value !== undefined) {
        commit(anchor.node, value || undefined);
      } else if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > 16) {
        close(true);
      } else {
        show({ ...anchor, preview: undefined });
        slider.current?.focus();
      }
    },
    onPointerCancel() {
      cancelPress();
      close(true);
    },
    onContextMenu(event) {
      if (mode === 'on-hold' && press.current) event.preventDefault();
    },
    onMouseDownCapture(event) {
      if (
        suppress.current &&
        event.target instanceof Node &&
        !popup.current?.contains(event.target)
      ) {
        event.preventDefault();
      }
    },
    onClickCapture(event) {
      if (mode === 'on-hold' && suppress.current && event.detail) {
        suppress.current = false;
        event.stopPropagation();
      }
    },
    onClick(event) {
      if (mode === 'on-hold') return;

      if (!(event.target instanceof Element) || popup.current?.contains(event.target)) return;

      if (!outerLeaf(event.target, outer)) return;

      event.stopPropagation();
      open(event.target, event.clientX, event.clientY);
    },
    onKeyDown(event) {
      if (!(event.target instanceof Element) || popup.current?.contains(event.target)) return;

      const choice = outerLeaf(event.target, outer);

      if (!choice) return;

      if (
        mode === 'on-pick' &&
        (event.key === 'Enter' || event.key === ' ') &&
        choice.opener instanceof SVGElement
      ) {
        event.stopPropagation();
        open(event.target);
        return;
      }

      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.repeat ||
        !/^[0-5]$/.test(event.key)
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      const value = Number(event.key);
      commit(choice.node, value ? (value as Intensity) : undefined);
    },
  };

  const commitIntensity = (value: Intensity | undefined) => {
    if (anchor) commit(anchor.node, value);
  };
  const cancel = () => close(true);

  const control = anchor && editor && (
    <div className={styles.popup} ref={popup} data-intensity-popup="">
      <IntensitySlider
        ref={slider}
        label={t('ui.intensityFor', { aroma: anchor.node.label(i18n.language) })}
        labels={strengthLabels(t)}
        value={editor.values?.[anchor.node.id]}
        preview={anchor.preview}
        onChange={commitIntensity}
        onCancel={cancel}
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
