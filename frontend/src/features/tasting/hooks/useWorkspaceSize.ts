import { useEffect, useRef, useState } from 'react';

export function useWorkspaceSize() {
  const [dimensions, measure] = useState({ width: 0, height: 0, wide: false });
  const area = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = window.visualViewport;

    function resize() {
      if (!area.current) return;

      measure({
        width: window.innerWidth,
        wide: window.matchMedia('(min-width: 1121px) and (min-height: 491px)').matches,
        height: viewport?.height ?? window.innerHeight,
      });

      if (!viewport) return;

      if (viewport.scale === 1) {
        area.current.style.setProperty('--visible-height', viewport.height + 'px');
      } else {
        area.current.style.removeProperty('--visible-height');
      }
    }

    window.addEventListener('resize', resize);
    viewport?.addEventListener('resize', resize);
    resize();

    return () => {
      window.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', resize);
    };
  }, []);

  // The new grid rows must be in the DOM before scrolling the focused field.
  useEffect(() => {
    const field = document.activeElement;

    if (field?.matches('input, textarea, select') && area.current?.contains(field)) {
      field.scrollIntoView({ block: 'center' });
    }
  }, [dimensions]);

  return { area, dimensions };
}
