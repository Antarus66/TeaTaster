import { minimalTree, shinoTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import type { Wheel, WheelOption } from '@/shared/types/wheel';
import type { Draft } from '@/features/tasting/models/draft';

function option({ id, edition }: Wheel): WheelOption {
  if (!edition) throw Error('A current wheel must identify its edition');

  return { id, ...edition };
}

export function wheelCatalog(reference: Draft, glazed: Wheel, mountains: Wheel, citrus: Wheel) {
  const shinoRoot = shinoTree.raw;

  if ('kind' in shinoRoot) throw Error('Expected the complete Shino specimen');

  const versions: Wheel[] = [
    glazed,
    {
      ...reference.wheel,
      id: 1,
      edition: { key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 },
    },
    {
      ...reference.wheel,
      id: 3,
      edition: { key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 1 },
    },
    {
      ...reference.wheel,
      id: 6,
      edition: { key: 'shino', name: 'Shino', style: 'shino', artwork_version: 1 },
      revision: 1,
      root: shinoRoot,
    },
    mountains,
    citrus,
  ];
  const alternatives = [versions[3], glazed, versions[1], versions[2], mountains, citrus].map(
    option,
  );
  const current = { ...versions[3], alternatives };
  const root = minimalTree.raw;

  if ('kind' in root) throw Error('Expected the complete historical Glazed Cup specimen');

  const draft: Draft = {
    ...reference,
    wheel: {
      ...reference.wheel,
      id: 4,
      revision: 1,
      root,
      alternatives,
      edition: { key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 1 },
    },
    picks: { lemon: [1, 2], rose: [1], jasmine: [2] },
    intensities: { 1: { lemon: 4 }, 2: { lemon: 2 } },
  };
  const room: Draft = { ...reference, wheel: { ...versions[1], alternatives } };
  function read(path: string) {
    if (path === 'wheels/current/') return current;

    return versions.find(({ id }) => path === 'wheels/' + id + '/');
  }
  const shino: Draft = { ...draft, wheel: { ...versions[3], alternatives } };
  return { draft, room, read, shino, standard: { ...draft, wheel: current } };
}
