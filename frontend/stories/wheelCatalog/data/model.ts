import type { View } from '@/shared/types/profile';
import type { DesignId } from '@/design-system/wheels';

export const views = ['wheel', 'profile', 'tower'] as const satisfies readonly View[];
export type Print = `print:${'a' | 'b' | 'c' | 'd' | 'e' | 'f'}`;
export type Story = `${string}--${string}`;
export type Target = Print | Story;
type Variants = Partial<Record<View, Readonly<Record<string, Target>>>>;
export type Examples = Readonly<{
  stories: Record<View, Story>;
  variants?: Variants;
  interactive?: boolean;
  aliases?: readonly string[];
}>;
type Standalone = {
  [K in View]: Readonly<Record<K, Target> & Partial<Record<View, Target>>>;
}[View];
export type Study = Readonly<{
  name: string;
  source: string;
  stories: Standalone;
  variants?: Variants;
  stage: 'trial' | 'study' | 'archive';
}>;
export type Row =
  | (Study & { id: string })
  | (Examples & {
      id: DesignId;
      stage: 'edition';
      collection: 'TeaRoom' | 'TeaWheel';
      name: string;
      source: string;
    });

export function ordered(rows: readonly Row[]) {
  return [...rows].sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

export function available(row: Row) {
  return views.filter((view) => row.stories[view]);
}

export function explorationNames(row: Row) {
  const names = new Set<string>();

  if (row.id === 'citrus') names.add('Orange peel');

  for (const view of available(row)) {
    for (const name of Object.keys(row.variants?.[view] ?? {})) {
      if (
        name === 'ProfileScene' ||
        name.startsWith('TeaWheel ·') ||
        name.startsWith('TeaRoom ·')
      ) {
        continue;
      }

      names.add(name);
    }
  }

  return [...names].sort((a, b) => a.localeCompare(b, 'en'));
}

function matches(row: Row, query: string) {
  const names = [row.name, row.source, row.id];

  if (row.stage === 'edition') names.push(...(row.aliases ?? []));

  for (const view of available(row)) {
    const target = row.stories[view];

    if (target) names.push(target);

    for (const [name, id] of Object.entries(row.variants?.[view] ?? {})) names.push(name, id);
  }

  return names.some(
    (name) =>
      name.toLowerCase().includes(query) || name.toLowerCase().replaceAll('-', ' ').includes(query),
  );
}

export function reading(rows: readonly Row[], search: string, stage: string, choice?: string) {
  const query = search.trim().toLowerCase();
  const visible = rows.filter((row) => (!stage || row.stage === stage) && matches(row, query));
  const selected = visible.find((row) => row.id === choice) ?? visible[0];
  return { visible, selected };
}
