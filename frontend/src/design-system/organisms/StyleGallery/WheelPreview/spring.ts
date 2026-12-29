import schema from '#aroma-schema';
import { resources } from '@/shared/i18n/format';
import { AromaTree } from '@/shared/models/wheel';
import type { RawAroma } from '@/shared/types/wheel';
import shino from '@/design-system/wheels/designs/Shino/wheel/Shino/shino.json';
import families from '@/design-system/organisms/StyleGallery/WheelPreview/minimal.json';
import glaze from '@/design-system/organisms/StyleGallery/WheelPreview/flowing.json';

const { en, ua, cs } = resources;

type Node = { name: string; color?: string; ring?: string; children?: Node[] };

function historicalNode(node: Node): RawAroma {
  const name = node.name as keyof typeof en.translation.aromas;

  return {
    id: name,
    kind: node.children ? 'category' : 'leaf',
    color: node.color ?? '',
    ring: node.ring === 'taste' || node.ring === 'character' ? node.ring : undefined,
    en: en.translation.aromas[name],
    cs: cs.translation.aromas[name],
    ua: ua.translation.aromas[name],
    children: node.children?.map(historicalNode),
  };
}

export const profileTree = new AromaTree({
  color: schema.color,
  children: schema.children.map(historicalNode),
});

export const minimalTree = new AromaTree({
  color: '',
  children: families.map(({ notes, ...family }, index) => ({
    ...family,
    id: 'family-' + index,
    kind: 'category',
    children: notes.map((label) => ({
      ...label,
      kind: 'leaf',
      color: family.color,
    })),
  })),
});

// The two standard Minimalist publications share leaf identities and translations.
export const flowingTree = new AromaTree({
  color: schema.color,
  children: glaze.map(({ color, groups }, index) => {
    const { notes, ...family } = families[index];
    const labels = new Map(notes.map((note) => [note.id, note]));
    return {
      ...family,
      color,
      id: 'family-' + index,
      family_key: 'flowing-family-' + index,
      kind: 'category',
      children: groups.map(({ ids, ...group }, position) => ({
        ...group,
        id: 'group-' + index + '-' + position,
        kind: 'category',
        children: ids.map((id) => {
          const note = labels.get(id);

          if (!note) throw Error('Missing Minimalist preview aroma ' + id);

          return { ...note, kind: 'leaf', color: '' };
        }),
      })),
    };
  }),
});

const notes = new Map(families.flatMap((f) => f.notes).map((note) => [note.id, note]));
export const shinoTree = new AromaTree({
  color: '',
  children: shino.families.map(({ groups, cs, en, ua, color }, i) => ({
    id: 'shino-family-' + i,
    cs,
    en,
    ua,
    color,
    kind: 'category',
    children: groups.map(({ aromas, ...group }, j) => ({
      ...group,
      id: 'shino-group-' + i + '-' + j,
      kind: 'category',
      children: aromas.map((id) => ({ ...notes.get(id)!, kind: 'leaf', color: '' })),
    })),
  })),
});

// Only these six Spring Mist infusions feed the previews, including on locked cards.
export const infusions = [
  'forest-fog bamboo mown-grass jasmine bergamot lemon character-fresh',
  'forest-fog bamboo jasmine osmanthus pear bergamot light-honey raspberry taste-sweet',
  'jasmine osmanthus pear fig raspberry light-honey vanilla almond character-bright',
  'osmanthus fig light-honey vanilla almond cinnamon roasted-chestnut caramel taste-velvety',
  'fig dark-honey cinnamon roasted-chestnut heated-wood sandal moss character-rich',
  'dark-honey heated-wood sandal moss forest-fog taste-astringent',
].map((row, i) => ({
  number: i + 1,
  picks: row.split(' '),
  fields: [],
}));
