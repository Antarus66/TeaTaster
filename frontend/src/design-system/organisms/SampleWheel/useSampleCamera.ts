import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  dragCamera,
  dragThreshold,
  rotateCamera,
  type Camera,
} from '@/design-system/profile/projection/projection';

type Press = { id: number; x: number; y: number; camera: Camera; target: HTMLCanvasElement };

export function useSampleCamera(home: Camera, enabled: boolean) {
  const [camera, orient] = useState(home);
  const [moving, setMoving] = useState(false);
  const press = useRef<Press | null>(null);

  function stop() {
    const start = press.current;
    press.current = null;

    if (start?.target.hasPointerCapture(start.id)) start.target.releasePointerCapture(start.id);

    setMoving(false);
  }

  useLayoutEffect(() => {
    if (enabled) return stop;
  }, [enabled]);

  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0 || press.current) return;

    const { pointerId: id, clientX: x, clientY: y, currentTarget: target } = event;
    target.setPointerCapture(id);
    press.current = { id, x, y, target, camera };
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const start = press.current;

    if (!start || event.pointerId !== start.id) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (!moving && Math.hypot(dx, dy) < dragThreshold) return;

    setMoving(true);
    orient({ ...start.camera, ...dragCamera(start.camera, dx, dy) });
  }

  function release(event: PointerEvent<HTMLCanvasElement>) {
    if (event.pointerId === press.current?.id) stop();
  }

  function keyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    const next = event.key === 'Home' ? home : rotateCamera(camera, event.key);

    if (next === camera && event.key !== 'Home') return;

    event.preventDefault();
    orient(next);
  }

  const handlers = enabled
    ? {
        onPointerDown: down,
        onPointerMove: move,
        onPointerUp: release,
        onPointerCancel: release,
        onLostPointerCapture: release,
        onKeyDown: keyDown,
      }
    : {};
  return { camera, moving, handlers };
}
