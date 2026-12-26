import { api, type ResponseObserver } from '@/shared/http';
import { reviewGroup } from '@/shared/models/tasting';
import type { PublicResponse, PublicToken } from '@/features/sharing/types/resources';

function getPublic(token: PublicToken, onResponse?: ResponseObserver): Promise<PublicResponse> {
  return api<PublicResponse>(
    'public/tastings/' + encodeURIComponent(token) + '/',
    undefined,
    'GET',
    {
      version: 'v2',
      onResponse,
    },
  );
}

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
    publicFields(node, ['kind', 'id', 'en', 'ua', 'cs', 'color', 'ring', 'children']);

    if (node.children) publicNodes(node.children);
  }
}

export async function readPublicTasting(
  token: PublicToken,
  onResponse?: ResponseObserver,
): Promise<PublicResponse> {
  if (typeof token !== 'string' || !token) throw Error('Expected a public token');

  const result = await getPublic(token, onResponse);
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

  return result;
}
