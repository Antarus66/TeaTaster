import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

// Measure the slot, not the SVG. The editable SVG unmounts while the scene is active.
export function useWheelBounds() {
  const full = useRef<HTMLDivElement>(null);
  const [wheelRect, setBounds] = useState<DOMRectReadOnly>();

  useLayoutEffect(() => {
    const frame = full.current;
    const circle = frame?.querySelector<HTMLElement>('.workspace > .circle');

    if (!frame || !circle) return;

    const observer = new ResizeObserver(() => {
      const { x, y, width, height } = circle.getBoundingClientRect();
      const size = Math.floor(Math.min(width, height));

      if (size) {
        setBounds(new DOMRectReadOnly(x + (width - size) / 2, y + (height - size) / 2, size, size));
      }
    });
    observer.observe(circle);
    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  return { full, wheelRect };
}

export function useRevealGroup(
  full: RefObject<HTMLDivElement | null>,
  active: boolean,
  current: number | undefined,
  language: string,
) {
  useLayoutEffect(() => {
    const tray = full.current?.querySelector<HTMLElement>('.picks .tray');

    if (!active || !tray) return;

    const reveal = () => {
      const selected = tray.querySelector<HTMLElement>(
        '[aria-current=true], button[aria-pressed=true]',
      );

      if (!selected || !tray.clientHeight) return;

      // A short screen can nest a scrolling tray in a scrolling sheet.
      // Adjust only these regions, never the outer viewport during native zoom.
      for (
        let box: HTMLElement | null = tray;
        box && box !== full.current;
        box = box.parentElement
      ) {
        if (box.scrollHeight <= box.clientHeight) continue;

        const top = box.getBoundingClientRect().top + box.clientTop;
        const row = selected.getBoundingClientRect();

        if (row.top < top || row.bottom > top + box.clientHeight) {
          box.scrollTop += row.top - top;
        }
      }
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(tray);
    const frame = requestAnimationFrame(reveal);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [full, active, current, language]);
}
