import {
  flowingTree,
  minimalTree,
  shinoTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import type { Wheel, WheelOption } from '@/shared/types/wheel';
import type { Draft } from '@/features/tasting/models/draft';

const alternatives: WheelOption[] = [
  { id: 6, key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 2 },
  { id: 1, key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 },
  { id: 3, key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 1 },
  { id: 5, key: 'shino', name: 'Shino', style: 'shino', artwork_version: 1 },
];

export function wheelCatalog(reference: Draft) {
  const versions = alternatives.map(({ id, ...edition }): Wheel => {
    const base = reference.wheel;

    if (edition.key !== 'minimal' && edition.key !== 'shino') return { ...base, id, edition };

    const root = edition.key === 'shino' ? shinoTree.raw : flowingTree.raw;

    if ('kind' in root) throw Error('Expected the complete wheel specimen');

    return { ...base, id, edition, revision: edition.key === 'minimal' ? 3 : 1, root };
  });
  const current = { ...versions[3], alternatives };
  const root = minimalTree.raw;

  if ('kind' in root) throw Error('Expected the original publication');

  const original = {
    ...versions[0],
    root,
    id: 4,
    revision: 1,
    edition: { key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 1 },
  };
  const draft: Draft = {
    ...reference,
    wheel: { ...original, alternatives },
    picks: { lemon: [1, 2], rose: [1], jasmine: [2] },
    intensities: { 1: { lemon: 4 }, 2: { lemon: 2 } },
  };
  const room: Draft = { ...reference, wheel: { ...versions[1], alternatives } };
  function read(path: string) {
    if (path === 'wheels/current/') return current;

    return versions.find(({ id }) => path === 'wheels/' + id + '/');
  }
  const shino: Draft = { ...draft, wheel: versions[3] };
  return { draft, room, read, shino, standard: { ...draft, wheel: current } };
}
