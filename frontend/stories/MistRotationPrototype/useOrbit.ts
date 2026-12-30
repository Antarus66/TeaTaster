import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clamp, type Camera } from '@/design-system/profile/projection/projection';
import { sceneCamera } from '@/design-system/wheels/rendering/scene';

const home = sceneCamera('cloudy-mountains');
const vertical = Math.PI / 2;
const low = 0.68;
const high = 2.2;
type Drag = Camera & { id: number; x: number; y: number };

export function useOrbit() {
  const [camera, orient] = useState(home);
  const drag = useRef<Drag | undefined>(undefined);

  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { ...camera, x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;

    if (!start || event.pointerId !== start.id) return;

    orient({
      azimuth: start.azimuth + (event.clientX - start.x) * 0.011,
      tilt: clamp(start.tilt + (event.clientY - start.y) * 0.006, -vertical, vertical),
      zoom: start.zoom,
    });
  }

  function release(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id === event.pointerId) drag.current = undefined;
  }

  function tiltTo(tilt: number) {
    orient({ ...camera, tilt: clamp(tilt, -vertical, vertical) });
  }

  const zoomIn = () => orient({ ...camera, zoom: Math.min(high, camera.zoom * 1.18) });
  const zoomOut = () => orient({ ...camera, zoom: Math.max(low, camera.zoom / 1.18) });
  const reset = () => orient(home);

  function keys(event: KeyboardEvent<HTMLCanvasElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    switch (event.key) {
      case 'ArrowUp':
        tiltTo(camera.tilt + 0.08);
        break;
      case 'ArrowDown':
        tiltTo(camera.tilt - 0.08);
        break;
      case 'ArrowLeft':
        orient({ ...camera, azimuth: camera.azimuth - 0.21 });
        break;
      case 'ArrowRight':
        orient({ ...camera, azimuth: camera.azimuth + 0.21 });
        break;
      case 'Home':
        reset();
        break;
      case '+':
      case '=':
        zoomIn();
        break;
      case '-':
        zoomOut();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return {
    camera,
    tiltTo,
    controls: {
      onReset: reset,
      onZoomIn: zoomIn,
      onZoomOut: zoomOut,
      zoomInDisabled: camera.zoom >= high,
      zoomOutDisabled: camera.zoom <= low,
    },
    handlers: {
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: release,
      onLostPointerCapture: release,
      onPointerCancel: release,
      onKeyDown: keys,
    },
  };
}
