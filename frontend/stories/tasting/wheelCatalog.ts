import {
  flowingTree,
  minimalTree,
  profileTree,
  shinoTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { wheelDesigns, type DesignId } from '@/design-system/wheels';
import type { Wheel, WheelOption } from '@/shared/types/wheel';
import type { Draft } from '@/features/tasting/models/draft';

function option({ id, edition }: Wheel): WheelOption {
  if (!edition) throw Error('A current wheel must identify its edition');

  return { id, ...edition };
}

// Shared by the local live menu, saved results and catalog. Only the menu supplies IDs.
export function editionSample(style: DesignId) {
  const { key, name, revision, artwork_version, stock, premium } = wheelDesigns[style];
  const edition = { key, name, style, artwork_version, composition: stock, premium };
  const tree = stock === 'TeaRoom' ? profileTree : style === 'shino' ? shinoTree : flowingTree;

  return { edition, revision, tree };
}

export function wheelCatalog(reference: Draft, glazed: Wheel, mountains: Wheel, citrus: Wheel) {
  function publish(style: DesignId, id: number) {
    const { edition, revision, tree } = editionSample(style);
    const root = style === 'classic' ? reference.wheel.root : tree.raw;

    if ('kind' in root) throw Error('Expected the complete specimen for ' + style);

    return { id, edition, revision, root, published: glazed.published };
  }

  // Stable fixture publication IDs preserve links to the earlier samples.
  const editions = {
    shino: publish('shino', 6),
    minimalist: publish('minimalist', glazed.id),
    classic: publish('classic', 1),
    lotus: publish('lotus', 9),
    'cloudy-mountains': publish('cloudy-mountains', mountains.id),
    citrus: publish('citrus', citrus.id),
    brush: publish('brush', 10),
    ripple: publish('ripple', 11),
    folds: publish('folds', 12),
  } satisfies Record<DesignId, Wheel>;
  const versions = Object.values(editions);
  const alternatives = versions.map(option);
  const menu = { alternatives, previews: [] };
  const current = { ...editions.shino, ...menu };
  const root = minimalTree.raw;

  if ('kind' in root) throw Error('Expected the complete historical Glazed Cup specimen');

  const draft: Draft = {
    ...reference,
    wheel: {
      ...reference.wheel,
      id: 4,
      revision: 1,
      root,
      ...menu,
      edition: { key: 'minimal', name: 'Glazed Cup', style: 'minimalist', artwork_version: 1 },
    },
    picks: { lemon: [1, 2], rose: [1], jasmine: [2] },
    intensities: { 1: { lemon: 4 }, 2: { lemon: 2 } },
  };
  const room: Draft = { ...reference, wheel: { ...editions.classic, ...menu } };
  function read(path: string) {
    if (path === 'wheels/current/') return current;

    return versions.find(({ id }) => path === 'wheels/' + id + '/');
  }
  const shino: Draft = { ...draft, wheel: current };
  return { draft, room, read, shino, editions, standard: { ...draft, wheel: current } };
}
