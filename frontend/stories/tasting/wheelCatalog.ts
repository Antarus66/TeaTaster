import { minimalTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import type { Wheel, WheelOption } from '@/shared/types/wheel';
import type { Draft } from '@/features/tasting/models/draft';

function option({ id, edition }: Wheel): WheelOption {
  if (!edition) throw Error('A current wheel must identify its edition');

  return { id, ...edition };
}

export function wheelCatalog(reference: Draft, glazed: Wheel, mountains: Wheel) {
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
    mountains,
  ];
  const alternatives = versions.map(option);
  const current = { ...glazed, alternatives };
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
  return { draft, room, read };
}
