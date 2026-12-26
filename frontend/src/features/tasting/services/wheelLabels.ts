import { languages, type Language } from '@/shared/i18n/format';
import { missingLanguages, validateWheel } from '@/shared/models/wheel';
import type { RawAroma, Wheel } from '@/shared/types/wheel';

const capacity = 4;
type Entry = { source: string; labels: string[] };

function ordered(items: RawAroma[]): RawAroma[] {
  return items.flatMap((item) => [item, ...ordered(item.children ?? [])]);
}

// Every name already in the draft is part of the immutable publication identity.
function identity(wheel: Wheel, keys: Language[]) {
  const nodes = ordered(wheel.root.children).map((node) => [
    node.id,
    node.kind,
    node.ring,
    node.color,
    ...keys.map((key) => node[key]),
    node.children?.length,
  ]);
  return JSON.stringify([wheel.id, wheel.published, wheel.revision, wheel.root.color, nodes]);
}

function cacheKey(key: Language) {
  return 'tea.wheel-labels.' + key + '.v1';
}

function entries(key: Language): Entry[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(cacheKey(key)) ?? '[]');
    return Array.isArray(data)
      ? data
          .filter((row) => typeof row?.source === 'string' && Array.isArray(row.labels))
          .slice(0, capacity)
      : [];
  } catch {
    return [];
  }
}

function recover(original: Wheel, candidate?: Wheel, persist = false) {
  const missing = missingLanguages(original);
  const present = languages.filter((key) => !missing.includes(key));
  const source = identity(original, present);

  if (!original.published || (candidate && identity(candidate, present) !== source)) {
    throw Error('Wrong publication');
  }

  const wheel = structuredClone(original);
  const nodes = ordered(wheel.root.children);
  const incoming = candidate && ordered(candidate.root.children);

  for (const key of missing) {
    const labels = incoming
      ? incoming.map((node) => node[key])
      : entries(key).find((row) => row.source === source)?.labels;

    if (!labels || labels.length !== nodes.length) throw Error('Missing wheel labels');

    nodes.forEach((node, i) => {
      const label = labels[i];

      if (!label?.trim()) throw Error('Invalid wheel label');

      node[key] = label;
    });
  }

  validateWheel(wheel, true);

  if (persist) {
    for (const key of missing) {
      const labels = nodes.map((node) => node[key]);
      const others = entries(key).filter((item) => item.source !== source);
      try {
        localStorage.setItem(
          cacheKey(key),
          JSON.stringify([{ source, labels }, ...others].slice(0, capacity)),
        );
      } catch {
        // The active draft can still use the in-memory copy.
      }
    }
  }

  return wheel;
}

export function cachedWheel(original: Wheel) {
  try {
    return recover(original);
  } catch {
    return;
  }
}

export function translatedWheel(original: Wheel, candidate: Wheel, persist: boolean) {
  validateWheel(candidate, true);
  return recover(original, candidate, persist);
}
