import {
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
  type ComponentType,
} from 'react';
import { Study, type GroupList } from '@stories/IndependentWheelPrototype/Study';
import type { Drawing } from '@stories/MinimalistPrototype/model';
import { Chroma, Ripple, Glaze, Dusk } from '@stories/MinimalistPrototype/color/Spectrum';
import { Mosaic, Bloom, Layers } from '@stories/MinimalistPrototype/color/Lenses';
import { Terrace, Twist } from '@stories/MinimalistPrototype/color/Fan';
import { PaletteContext, spectrum } from '@stories/MinimalistPrototype/color/tones';
import base from '@stories/MinimalistPrototype/Minimal.module.css';
import s from '@stories/MinimalistPrototype/color/Color.module.css';

const drawings = { Chroma, Ripple, Glaze, Mosaic, Bloom, Layers, Terrace, Twist, Dusk };
export function ColorStudy({
  design,
  palette = spectrum,
  drawing = drawings[design],
  startInOverview = false,
  groupsFor,
}: {
  design: keyof typeof drawings;
  palette?: typeof spectrum;
  drawing?: ComponentType<Drawing>;
  startInOverview?: boolean;
  groupsFor?: GroupList;
}) {
  // Touch browsers can snap a tap to an adjacent slice's bounding box.
  // Keep the actual SVG hit, but wait for a click so scrolling never picks a note.
  const touch = useRef<SVGGElement | null>(null);
  function rememberTarget(event: PointerEvent<HTMLDivElement>) {
    touch.current = null;

    if (event.pointerType !== 'touch') return;

    const hit = document.elementFromPoint(event.clientX, event.clientY);

    if (hit && event.currentTarget.contains(hit)) {
      touch.current = hit.closest<SVGGElement>('g[data-tier]');
    }
  }
  function routeTap(event: ReactMouseEvent<HTMLDivElement>) {
    const slice = touch.current;
    touch.current = null;

    if (!slice?.isConnected || !event.detail || !(event.target instanceof SVGElement)) return;

    if (slice.contains(event.target)) return;

    event.stopPropagation();
    slice.focus({ preventScroll: true });
    slice.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
  return (
    <div
      data-design={design}
      className={base.scope + ' ' + s.scope}
      onPointerDownCapture={rememberTarget}
      onClickCapture={routeTap}
    >
      <PaletteContext.Provider value={palette}>
        <Study
          key={design}
          edition="silk"
          drawing={drawing}
          groupsFor={groupsFor}
          pigment={palette.pigment}
          startInOverview={startInOverview}
        />
      </PaletteContext.Provider>
    </div>
  );
}
