import { reviewGroup } from '@/shared/models/tasting';
import type { PublicResponse } from '@/features/sharing/types/resources';

// Keep the public disclosure boundary in force even when schema checks only warn.
function publicFields<T extends object>(value: T, allowed: (keyof T)[]) {
  const fields = new Set<PropertyKey>(allowed);

  if (Object.keys(value).some((key) => !fields.has(key))) {
    throw Error('Unexpected private data in a public tasting');
  }
}

function publicNodes(nodes: PublicResponse['wheel']['root']['children']) {
  for (const node of nodes) {
    // Public aroma IDs are required for picks. Private wheel and tea IDs are not.
    publicFields(node, ['kind', 'id', 'en', 'ua', 'cs', 'color', 'ring', 'family_key', 'children']);

    if (
      node.family_key !== undefined &&
      (node.kind !== 'category' ||
        typeof node.family_key !== 'string' ||
        !/^flowing-family-\d+$/.test(node.family_key))
    ) {
      throw Error('Invalid public family identifier');
    }

    if (node.children) publicNodes(node.children);
  }
}

export function requirePublicFields(result: PublicResponse) {
  publicFields(result, ['started_at', 'tracking', 'rating', 'notes', 'tea', 'wheel', 'groups']);
  publicFields(result.tea, ['name', 'type_name', 'producer', 'year']);
  publicFields(result.wheel, ['revision', 'root']);
  publicFields(result.wheel.root, ['color', 'children']);
  publicNodes(result.wheel.root.children);

  for (const group of result.groups) {
    publicFields(group, [
      'number',
      'temperature',
      'weight',
      'volume',
      'seconds',
      'picks',
      'intensities',
    ]);
    // Intensity maps may identify only the public picks in this group.
    reviewGroup(group);
  }
}
