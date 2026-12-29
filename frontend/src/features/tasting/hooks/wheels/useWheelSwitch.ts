import { useLayoutEffect, useRef, useState } from 'react';

import { useWheelAccess } from '@/features/tasting/components/WheelAccessScope';
import { useDraft } from '@/features/tasting/hooks/useDraft';
import { useWheelOptions } from '@/features/tasting/hooks/wheels/useWheelOptions';
import type { Draft } from '@/features/tasting/models/draft';
import { switchWheel } from '@/features/tasting/models/wheels/switchWheel';
import { readPinnedWheel } from '@/features/tasting/services/api';
import { api } from '@/shared/http';
import { isPaidWheel, publishedWheel } from '@/shared/models/wheel';
import type { Wheel, WheelOption } from '@/shared/types/wheel';

type SwitchResult = { previous: Draft; target: Wheel; labels?: Wheel } | { failed: Draft };

function visible(result: SwitchResult, draft?: Draft) {
  if ('failed' in result) return result.failed === draft;

  return draft?.wheel === result.target && draft.revision === result.previous.revision + 1;
}

function useRequestSequence(
  source: Draft | undefined,
  access: ReturnType<typeof useWheelAccess>,
  request: typeof api,
) {
  const generation = access?.generation;
  const granted = access?.granted;
  const active = useRef<{
    source?: Draft;
    generation?: number;
    granted?: boolean;
    request: typeof api;
    sequence: number;
  }>(undefined);

  useLayoutEffect(() => {
    active.current = { source, generation, granted, request, sequence: 0 };
    return () => {
      active.current = undefined;
    };
  }, [source, generation, granted, request]);

  return function beginRequest() {
    const scope = active.current;

    if (
      scope?.request !== request ||
      scope.source !== source ||
      scope.generation !== generation ||
      scope.granted !== granted
    ) {
      return;
    }

    const token = ++scope.sequence;
    return () => scope === active.current && token === scope.sequence;
  };
}

export function useWheelSwitch(request = api, labels?: Wheel) {
  const access = useWheelAccess();
  const { draft, ready, edit } = useDraft();
  const source = access && ready && !draft?.pending ? draft : undefined;
  const {
    options,
    previews,
    premiumOrder,
    refresh: refreshMenu,
  } = useWheelOptions(source, access?.generation, request);
  const beginRequest = useRequestSequence(source, access, request);
  const [result, setResult] = useState<SwitchResult>();
  const dismiss = () => setResult(undefined);

  if (result && !visible(result, source)) dismiss();

  async function refresh() {
    const active = beginRequest();

    if (!source || !active) return false;

    const fresh = await refreshMenu();

    if (!active()) return false;

    if (!fresh) setResult({ failed: source });
    else if (result && 'failed' in result) dismiss();

    return fresh;
  }

  async function choose(choice: WheelOption) {
    if (!source || !options?.includes(choice)) return;

    if (isPaidWheel(choice) && !access?.granted) return;

    const active = beginRequest();

    if (!active || source.wheel.id === choice.id) return;

    try {
      const target = publishedWheel(await readPinnedWheel(request, choice.id));

      if (!active()) return;

      const next = switchWheel(source, target, choice, {
        alternatives: options,
        previews,
        premium_order: premiumOrder,
      });
      const applied = await edit((current) => (current === source ? next : current), active);

      if (applied && Object.keys(source.picks).some((id) => !Object.hasOwn(next.picks, id))) {
        setResult({ previous: source, target: next.wheel, labels });
      }
    } catch {
      if (active()) setResult({ failed: source });
    }
  }

  function undo() {
    if (!result || !('previous' in result) || !source) return;

    const active = beginRequest();

    if (active) void edit((current) => (current === source ? result.previous : current), active);
  }

  const picker =
    source && options?.length
      ? { options, previews, premiumOrder, refresh, choose, activeId: source.wheel.id }
      : undefined;
  const removed =
    result && 'previous' in result && source
      ? { previous: result.previous, labels: result.labels, current: source, undo }
      : undefined;
  return { picker, message: result && { removed, dismiss } };
}
