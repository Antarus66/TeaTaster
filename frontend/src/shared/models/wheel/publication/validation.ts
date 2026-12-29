import { languages, requiredLabels } from '@/shared/i18n/format';
import {
  resolveDrawing,
  citrusRevision,
  isGroupedRevision,
  isPaidWheel,
} from '@/shared/models/wheel/publication/edition';
import {
  previewKeys,
  type RawAromaTree,
  type Wheel,
  type WheelEdition,
  type WheelOption,
} from '@/shared/types/wheel';

type TreeSource = {
  root: unknown;
  revision?: number;
  id?: number;
  edition?: unknown;
  alternatives?: unknown;
  previews?: unknown;
  premium_order?: unknown;
};

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function label(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

// Validation guarantees that each language is either complete or absent.
export function missingLanguages(wheel: Wheel) {
  const first = wheel.root.children[0];
  return languages.filter((key) => !first?.[key]);
}

function countLabels(node: Record<string, unknown>, counts: Map<string, number>) {
  for (const key of languages) {
    if (!(key in node)) continue;

    if (!label(node[key])) throw Error('Invalid wheel label');

    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
}

// Existing persisted drafts can omit inherited colors. Only newly received trees
// are narrowed to RawAromaTree, for which each color must be a string.
function checkNodes(items: unknown, colors: boolean, revision: number, outer?: Set<string>) {
  const nested = isGroupedRevision(revision);
  const leaves = new Set<string>();
  const counts = new Map<string, number>();
  const ids = new Set<string>();

  function check(children: unknown, depth = 0, eligible = true) {
    if (!Array.isArray(children) || children.length === 0) throw Error('Missing tree');

    for (const n of children) {
      if (!record(n) || !label(n.id) || ids.has(n.id)) {
        throw Error('Invalid wheel');
      }

      if ((colors || 'color' in n) && typeof n.color !== 'string') {
        throw Error('Invalid wheel color');
      }

      if (n.ring !== undefined && n.ring !== 'taste' && n.ring !== 'character') {
        throw Error('Invalid ring');
      }

      if (nested && (n.ring || n.kind !== (depth < 2 ? 'category' : 'leaf'))) {
        throw Error('Invalid wheel hierarchy');
      }

      countLabels(n, counts);
      ids.add(n.id);

      if (n.kind === 'category') {
        check(n.children, depth + 1, eligible && !n.ring);
      } else if (n.kind === 'leaf' && n.children === undefined) {
        leaves.add(n.id);

        if (eligible) outer?.add(n.id);
      } else {
        throw Error('Unknown node');
      }
    }
  }

  check(items);

  const required = nested ? languages : requiredLabels;

  if (required.some((key) => !counts.has(key))) throw Error('Invalid wheel');

  if ([...counts.values()].some((count) => count !== ids.size)) {
    throw Error('Incomplete wheel labels');
  }

  return leaves;
}

const publishedStyles = new Set([
  'classic',
  'lotus',
  'minimalist',
  'shino',
  'cloudy-mountains',
  'citrus',
]);
const savedStyles = new Set([...publishedStyles, 'brush', 'ripple', 'folds']);

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function edition(value: unknown): value is WheelEdition {
  return (
    record(value) &&
    label(value.key) &&
    /^[a-zA-Z0-9_-]{1,50}$/.test(value.key) &&
    label(value.name) &&
    value.name.length <= 100 &&
    label(value.style) &&
    savedStyles.has(value.style) &&
    positive(value.artwork_version)
  );
}

function selectable(value: unknown): value is WheelOption {
  return (
    record(value) &&
    positive(value.id) &&
    edition(value) &&
    (publishedStyles.has(value.style) || resolveDrawing(value) === value.style) &&
    resolveDrawing(value) !== undefined
  );
}

// Citrus and Cloudy Mountains were published independently. Either draft
// could cache a legacy offer under the other wheel's newly reserved key.
export function isRetiredOffer(value: unknown, revision: number) {
  return (
    record(value) &&
    positive(value.id) &&
    edition(value) &&
    value.composition === undefined &&
    ((value.key === 'cloudy-mountains' && revision !== 4) ||
      (value.key === 'citrus' && revision !== citrusRevision)) &&
    value.artwork_version === 1 &&
    ['classic', 'minimalist', 'lotus', 'shino'].includes(value.style)
  );
}

// Private history may use a renderer that is unavailable for new selections.
function checkEditions(
  wheel: TreeSource,
): asserts wheel is TreeSource &
  Pick<Wheel, 'edition' | 'alternatives' | 'previews' | 'premium_order'> {
  if (wheel.edition !== undefined && !edition(wheel.edition)) throw Error('Invalid wheel edition');

  const { previews } = wheel;

  if (
    previews !== undefined &&
    (!Array.isArray(previews) ||
      previews.some((key) => !previewKeys.includes(key)) ||
      new Set(previews).size !== previews.length)
  ) {
    throw Error('Invalid wheel previews');
  }

  if (wheel.alternatives === undefined) {
    if (wheel.premium_order !== undefined) throw Error('Missing wheel options');

    return;
  }

  if (!Array.isArray(wheel.alternatives)) throw Error('Invalid wheel options');

  const ids = new Set<number>();
  const keys = new Set<string>();
  const editions: string[] = [];

  for (const option of wheel.alternatives) {
    if (!selectable(option) || ids.has(option.id) || keys.has(option.key)) {
      throw Error('Invalid wheel option');
    }

    ids.add(option.id);
    keys.add(option.key);

    if (isPaidWheel(option)) editions.push(option.key);
  }

  if (wheel.premium_order !== undefined) {
    const order = wheel.premium_order;
    const paid = (key: string) => editions.includes(key);

    if (
      !Array.isArray(previews) ||
      !Array.isArray(order) ||
      order.length !== editions.length + previews.length ||
      new Set(order).size !== order.length ||
      order.some((key) => !editions.includes(key) && !previews.includes(key)) ||
      order.filter(paid).some((key, index) => key !== editions[index]) ||
      order.filter((key) => !paid(key)).some((key, index) => key !== previews[index])
    ) {
      throw Error('Invalid premium wheel order');
    }
  }
}

function checkVersion(wheel: TreeSource & Pick<Wheel, 'edition'>, requireId: boolean) {
  if (requireId && !positive(wheel.id)) {
    throw Error('Invalid wheel ID');
  }

  const { edition, revision } = wheel;

  const drawing = resolveDrawing(edition, revision);

  if (!drawing || !positive(revision)) throw Error('Unsupported wheel');

  const privateVersion = requireId || 'id' in wheel || 'published' in wheel;

  if (privateVersion && !edition && drawing !== 'legacy') throw Error('Missing wheel edition');

  return revision;
}

export function validateWheel(wheel: TreeSource, requireId = false, outer?: Set<string>) {
  checkEditions(wheel);
  const revision = checkVersion(wheel, requireId);

  if (!record(wheel.root)) throw Error('Missing tree');

  return checkNodes(wheel.root.children, false, revision, outer);
}

function checkTree(root: unknown, revision: number): asserts root is RawAromaTree {
  if (!record(root) || typeof root.color !== 'string') throw Error('Invalid wheel color');

  checkNodes(root.children, true, revision);
}

// Older saved reviews predate explicit colors. Match AromaTree's inheritance
// without writing defaults into the original response or an offline draft.
function inheritedColors(node: unknown, fallback = ''): unknown {
  if (!record(node)) return node;

  return {
    color: fallback,
    ...node,
    ...(Array.isArray(node.children)
      ? { children: node.children.map((child) => inheritedColors(child)) }
      : {}),
  };
}

export function reviewRoot(wheel: TreeSource, owner = false): RawAromaTree {
  checkEditions(wheel);
  const requireId =
    wheel.revision !== undefined &&
    wheel.revision >= 4 &&
    (owner || 'id' in wheel || 'edition' in wheel || 'published' in wheel);
  const revision = checkVersion(wheel, requireId);
  const root =
    record(wheel.root) && !('color' in wheel.root)
      ? inheritedColors(wheel.root, 'white')
      : wheel.root;
  checkTree(root, revision);
  return root;
}

export function publishedWheel(wheel: TreeSource & Pick<Wheel, 'id' | 'published'>): Wheel {
  checkEditions(wheel);
  const revision = checkVersion(wheel, true);

  if (!label(wheel.published)) throw Error('Missing publication');

  checkTree(wheel.root, revision);
  return { ...wheel, root: wheel.root, revision };
}
