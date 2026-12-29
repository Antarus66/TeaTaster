import { useRef, type MouseEvent as ReactMouseEvent, type PointerEvent } from 'react';

// A phone can retarget taps between adjacent narrow leaves. Keep the original SVG target.
export function useWheelTouch() {
  const touchTarget = useRef<Element | null>(null);

  const rememberTouch = (e: PointerEvent<SVGSVGElement>) => {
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

  const redirectClick = (e: ReactMouseEvent<SVGSVGElement>) => {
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
