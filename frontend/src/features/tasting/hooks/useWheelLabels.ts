import { useEffect, useState } from 'react';
import { api } from '@/shared/http';
import { missingLanguages, publishedWheel } from '@/shared/models/wheel';
import { readPinnedWheel } from '@/features/tasting/services/api';
import type { Wheel } from '@/shared/types/wheel';
import type { Draft } from '@/features/tasting/models/draft';
import { cachedWheel, translatedWheel } from '@/features/tasting/services/wheelLabels';

export function useWheelLabels(draft?: Draft, request = api) {
  const wheel = draft?.wheel;
  const owner = draft?.owner;
  const id = draft?.id;
  const [result, setResult] = useState<{
    owner?: string;
    id?: string;
    original: Wheel;
    display?: Wheel;
  }>();
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt((value) => value + 1);
  const needsLabels = wheel && missingLanguages(wheel).length > 0;
  const active =
    result?.original === wheel && result?.id === id && result?.owner === owner ? result : undefined;
  useEffect(() => {
    if (!needsLabels || active?.display) return;

    let current = true;
    const persist = request === api;
    const resolve = async () => {
      const set = (display?: Wheel) => {
        if (current) setResult({ owner, id, original: wheel, display });
      };
      const cached = persist && cachedWheel(wheel);

      if (cached) return set(cached);

      try {
        if (navigator.onLine === false) return set();

        const found = await readPinnedWheel(request, wheel.id);

        if (current) set(translatedWheel(wheel, publishedWheel(found), persist));
      } catch {
        set();
      }
    };
    const reconnect = () => setAttempt((value) => value + 1);
    window.addEventListener('online', reconnect);
    void resolve();
    return () => {
      current = false;
      window.removeEventListener('online', reconnect);
    };
  }, [needsLabels, owner, id, wheel, active?.display, attempt, request]);
  return {
    wheel: active?.display ?? wheel,
    unavailable: Boolean(needsLabels && active && !active.display),
    retry,
  };
}
