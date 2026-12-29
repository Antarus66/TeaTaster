import { AromaTree } from '@/shared/models/wheel';
import type { RawAroma, WheelEdition } from '@/shared/types/wheel';
import families from '@/design-system/organisms/StyleGallery/WheelPreview/minimal.json';
import shino from '@/design-system/wheels/designs/Shino/wheel/Shino/shino.json';

// These publications share the original 136 slots, but use different family labels.
// The current live menu can move on to another vocabulary.
const labels = new Map(families.flatMap((family) => family.notes).map((note) => [note.id, note]));

function slot(id: string): RawAroma {
  const note = labels.get(id);

  if (!note) throw Error('Missing historical label for ' + id);

  return { ...note, kind: 'leaf', color: '' };
}

function savedTree(clay: boolean) {
  const prefix = clay ? 'shino-' : '';
  return new AromaTree({
    color: clay ? '' : 'white',
    children: shino.families.map(({ groups, color, ...family }, index) => {
      const { en, ua, cs } = clay ? family : families[index];
      return {
        id: prefix + 'family-' + index,
        family_key: clay ? undefined : 'flowing-family-' + index,
        kind: 'category',
        en,
        ua,
        cs,
        color,
        children: groups.map(({ aromas, ...group }, position) => ({
          ...group,
          id: prefix + 'group-' + index + '-' + position,
          kind: 'category',
          children: aromas.map(slot),
        })),
      };
    }),
  });
}

const clay = savedTree(true);
const flowing = savedTree(false);

function publication(edition: WheelEdition, revision: number) {
  return {
    edition: { ...edition, composition: 'TeaWheel' as const },
    revision,
    tree: edition.style === 'shino' ? clay : flowing,
  };
}

export const savedWheels = {
  shino: publication(
    { key: 'shino', name: 'Shino', style: 'shino', artwork_version: 1, premium: false },
    14,
  ),
  citrus: publication(
    { key: 'citrus', name: 'Citrus', style: 'citrus', artwork_version: 1, premium: false },
    5,
  ),
  'cloudy-mountains': publication(
    {
      key: 'cloudy-mountains',
      name: 'Cloudy Mountains',
      style: 'cloudy-mountains',
      artwork_version: 1,
      premium: false,
    },
    4,
  ),
  lotus: publication(
    { key: 'lotus', name: 'Lotus folio', style: 'lotus', artwork_version: 2, premium: true },
    6,
  ),
  ripple: publication(
    {
      key: 'ripple-pools',
      name: 'Ripple pools',
      style: 'ripple',
      artwork_version: 1,
      premium: true,
    },
    8,
  ),
  brush: publication(
    {
      key: 'ink-currents',
      name: 'Ink currents',
      style: 'brush',
      artwork_version: 1,
      premium: true,
    },
    7,
  ),
};
