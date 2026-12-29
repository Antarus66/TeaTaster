import { useLayoutEffect, useState } from 'react';
import {
  loadRelief,
  type CreateRelief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/draw';

// Retain the factory for a reverse lift. Buffers belong to the active stage.
export function useMistModule(requested: boolean, failed: () => void) {
  const [factory, setFactory] = useState<CreateRelief>();
  useLayoutEffect(() => {
    if (!requested || factory) return;

    let current = true;
    void loadRelief().then(
      (create) => {
        if (current) setFactory(() => create);
      },
      () => {
        if (current) failed();
      },
    );
    return () => {
      current = false;
    };
  }, [requested, factory, failed]);
  return factory;
}
