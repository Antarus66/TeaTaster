import dynamic from 'next/dynamic';

import type { Draft } from '@/features/tasting/models/draft';
import type { Intensity } from '@/shared/types/tasting';
import { FamilyBrowser } from '@/design-system';
import { layout, type Aroma, type AromaTree } from '@/shared/models/wheel';

import { useDraft } from '@/features/tasting/hooks/useDraft';
import { setIntensity, toggle } from '@/features/tasting/models/selections';

const Circle = dynamic(() => import('@/design-system/organisms/AromaCircle/AromaCircle'), {
  ssr: false,
});

type Props = {
  draft: Draft;
  tree: AromaTree;
  picks: Aroma[];
  size: number | 'browser';
  group: number;
  strength: boolean;
};

export function LiveWheel({ draft, tree, picks, size, group, strength }: Props) {
  const { edit } = useDraft();
  const outer = new Set(layout(tree).outer.map((node) => node.id));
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

  function pickAroma(node: Aroma) {
    void edit((current) => {
      if (!sameWheel(current)) return current;

      const picked = current.tracking
        ? current.picks[node.id]?.includes(current.current)
        : !!current.picks[node.id];

      if (strength && outer.has(node.id) && picked) return current;

      return toggle(current, node.id);
    });
  }

  const identity = [draft.id, draft.wheel.id, group, !!draft.pending, strength].join(':');
  const controls = {
    selected,
    intensity: draft.pending
      ? undefined
      : {
          values: draft.intensities?.[group],
          change,
          mode: strength ? ('on-pick' as const) : ('on-hold' as const),
        },
    onPick: draft.pending ? undefined : pickAroma,
  };

  if (size === 'browser') return <FamilyBrowser key={identity} tree={tree} {...controls} />;

  return (
    <Circle key={identity} width={size} aromaTree={tree} locked={!!draft.pending} {...controls} />
  );
}
