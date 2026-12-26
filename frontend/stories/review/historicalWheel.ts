import type { RawAroma } from '@/shared/types/wheel';
import cs from '@/shared/i18n/locales/cs.json';
import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

import schema from '#aroma-schema';
import { comparison } from '@stories/review/springMist';

// Preserve the IDs of the shared timeline fixture while rendering all three rings.
export const selected = [
  'lemon',
  'rose',
  'character-fresh',
  'taste-sweet',
  'jasmine',
  'fig',
  'cherry',
  'taste-velvety',
  'character-bright',
  'light-honey',
  'dark-honey',
  'cardamom',
  'roasted-chestnut',
  'character-rich',
  'taste-astringent',
];

type Node = { name: string; color?: string; ring?: string; children?: Node[] };

function historicalNode(node: Node): RawAroma {
  const name = node.name as keyof typeof en.aromas;
  const index = selected.indexOf(name);

  return {
    id: index < 0 ? name : String(index),
    kind: node.children ? 'category' : 'leaf',
    color: node.color ?? '',
    ring: node.ring === 'taste' || node.ring === 'character' ? node.ring : undefined,
    en: en.aromas[name],
    cs: cs.aromas[name],
    ua: ua.aromas[name],
    children: node.children?.map(historicalNode),
  };
}

export const historicalWheel = {
  ...comparison.wheel,
  root: { color: schema.color, children: schema.children.map(historicalNode) },
};
