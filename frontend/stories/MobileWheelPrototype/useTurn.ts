import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { useWheelTouch } from '@/design-system/wheels/interaction/useWheelTouch';

type Gesture = { id: number; angle: number; x: number; y: number; moved: boolean };

// Measure from the wheel's pivot, including when it sits outside the phone.
function bearing(e: PointerEvent<SVGSVGElement>) {
  const matrix = e.currentTarget.getScreenCTM();
  const finger = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix?.inverse());
  return (Math.atan2(finger.x, -finger.y) * 180) / Math.PI;
}

function distance(e: PointerEvent<SVGSVGElement>, drag: Gesture) {
  return ((bearing(e) - drag.angle + 540) % 360) - 180;
}

export function useTurn(step: number, rotate: (steps: number) => void) {
  const touch = useWheelTouch();
  const [offset, setOffset] = useState(0);
  const gesture = useRef<Gesture | null>(null);
  const skipClick = useRef(false);

  function begin(e: PointerEvent<SVGSVGElement>) {
    if (!e.isPrimary || e.button !== 0) return;

    touch.rememberTouch(e);
    skipClick.current = false;
    gesture.current = {
      id: e.pointerId,
      angle: bearing(e),
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
  }

  function turn(e: PointerEvent<SVGSVGElement>) {
    const drag = gesture.current;

    if (!drag || drag.id !== e.pointerId) return;

    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return;

    drag.moved = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setOffset(distance(e, drag));
  }

  function finish(e: PointerEvent<SVGSVGElement>) {
    const drag = gesture.current;

    if (!drag || drag.id !== e.pointerId) return;

    gesture.current = null;
    skipClick.current = drag.moved || e.type === 'pointercancel';

    if (skipClick.current) touch.clearTouch();

    setOffset(0);

    if (drag.moved && e.type === 'pointerup') rotate(Math.round(distance(e, drag) / step));
  }

  function handleClick(e: MouseEvent<SVGSVGElement>) {
    if (skipClick.current && e.detail) e.stopPropagation();
    else touch.redirectClick(e);

    skipClick.current = false;
  }

  return {
    offset,
    handlers: {
      onPointerDown: begin,
      onPointerMove: turn,
      onPointerUp: finish,
      onPointerCancel: finish,
      onClickCapture: handleClick,
    },
  };
}
