import { loadEnamel } from '@/design-system/wheels/designs/Shino/enamel';
import { useEffect, useReducer, useRef, useState } from 'react';
import type { Geometry } from '@/shared/models/profile';
import type { createKiln } from '@/design-system/wheels/designs/Shino/profile/kiln/surface';

type Kiln = ReturnType<typeof createKiln>;

export function useKiln(model: Geometry | undefined, failed: () => void) {
  const sections = useRef<SVGGElement>(null);
  const [loaded, setLoaded] = useState<{ model: Geometry; kiln: Kiln }>();
  const [, redraw] = useReducer((n) => n + 1, 0);

  if (loaded && loaded.model !== model) setLoaded(undefined);

  useEffect(() => {
    if (!model?.planes.some((p) => p.points.length)) return;

    let active = true;
    let kiln: Kiln;
    const fail = () => {
      if (active) failed();
    };
    void Promise.all([
      import('@/design-system/wheels/designs/Shino/profile/kiln/surface'),
      loadEnamel(),
    ])
      .then(([{ createKiln }, enamel]) => {
        if (!active) return;

        kiln = createKiln(model, redraw, fail, enamel?.tile);
        setLoaded({ model, kiln });
      })
      .catch(fail);
    return () => {
      active = false;
      kiln?.dispose();
    };
  }, [model, failed]);
  return { sections, kiln: loaded?.model === model ? loaded?.kiln : undefined };
}
