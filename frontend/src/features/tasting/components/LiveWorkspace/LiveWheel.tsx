import dynamic from 'next/dynamic';

import type { Draft } from '@/features/tasting/models/draft';
import type { Intensity } from '@/shared/types/tasting';
import type { Aroma, AromaTree } from '@/shared/models/wheel';

import { useDraft } from '@/features/tasting/hooks/useDraft';
import { setIntensity, toggle } from '@/features/tasting/models/selections';

const Circle = dynamic(() => import('@/design-system/organisms/AromaCircle/AromaCircle'), {
  ssr: false,
});

type Props = { draft: Draft; tree: AromaTree; picks: Aroma[]; size: number; group: number };

export function LiveWheel({ draft, tree, picks, size, group }: Props) {
  const { edit } = useDraft();
  const selected = picks
    .filter((node) => !draft.tracking || draft.picks[node.id].includes(draft.current))
    .map((node) => node.id);

  function sameWheel(current: Draft) {
    return (
      current.id === draft.id &&
      current.owner === draft.owner &&
      current.wheel.id === draft.wheel.id
    );
  }

  function change(id: string, value?: Intensity) {
    void edit((current) => {
      const activeGroup = current.tracking ? current.current : 0;

      if (!sameWheel(current) || activeGroup !== group) return current;

      return setIntensity(current, id, value);
    });
  }

  const pickAroma = (node: Aroma) =>
    void edit((current) => (sameWheel(current) ? toggle(current, node.id) : current));

  return (
    <Circle
      key={[draft.id, draft.wheel.id, group, !!draft.pending].join(':')}
      width={size}
      aromaTree={tree}
      intensity={draft.pending ? undefined : { values: draft.intensities?.[group], change }}
      selected={selected}
      onPick={draft.pending ? undefined : pickAroma}
    />
  );
}
