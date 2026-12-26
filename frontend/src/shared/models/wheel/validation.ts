import { languages, requiredLabels } from '@/shared/i18n/format';
import type { RawAromaTree, Wheel } from '@/shared/types/wheel';

type TreeSource = { root: unknown; revision?: number; id?: number };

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
function checkNodes(items: unknown, colors: boolean, outer?: Set<string>) {
  const leaves = new Set<string>();
  const counts = new Map<string, number>();
  const ids = new Set<string>();

  function check(children: unknown, eligible = true) {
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

      countLabels(n, counts);
      ids.add(n.id);

      if (n.kind === 'category') {
        check(n.children, eligible && !n.ring);
      } else if (n.kind === 'leaf' && n.children === undefined) {
        leaves.add(n.id);

        if (eligible) outer?.add(n.id);
      } else {
        throw Error('Unknown node');
      }
    }
  }

  check(items);

  if (requiredLabels.some((key) => !counts.has(key))) throw Error('Invalid wheel');

  if ([...counts.values()].some((count) => count !== ids.size)) {
    throw Error('Incomplete wheel labels');
  }

  return leaves;
}

function checkVersion(wheel: TreeSource, requireId: boolean) {
  if (requireId && (!Number.isSafeInteger(wheel.id) || !wheel.id || wheel.id < 1)) {
    throw Error('Invalid wheel ID');
  }

  if (wheel.revision !== 1 && wheel.revision !== 2) throw Error('Unsupported wheel');

  return wheel.revision;
}

export function validateWheel(wheel: TreeSource, requireId = false, outer?: Set<string>) {
  checkVersion(wheel, requireId);

  if (!record(wheel.root)) throw Error('Missing tree');

  return checkNodes(wheel.root.children, false, outer);
}

function checkTree(root: unknown): asserts root is RawAromaTree {
  if (!record(root) || typeof root.color !== 'string') throw Error('Invalid wheel color');

  checkNodes(root.children, true);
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

export function reviewRoot(wheel: TreeSource): RawAromaTree {
  checkVersion(wheel, false);
  const root =
    record(wheel.root) && !('color' in wheel.root)
      ? inheritedColors(wheel.root, 'white')
      : wheel.root;
  checkTree(root);
  return root;
}

export function publishedWheel(wheel: TreeSource & Pick<Wheel, 'id' | 'published'>): Wheel {
  const revision = checkVersion(wheel, true);

  if (!label(wheel.published)) throw Error('Missing publication');

  checkTree(wheel.root);
  return { ...wheel, root: wheel.root, revision };
}
