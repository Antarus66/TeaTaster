import { useEffect, useRef, useState } from 'react';

export function useSquare() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, set] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: r }]) =>
      set(Math.floor(Math.min(r.width, r.height))),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return { ref, size };
}
