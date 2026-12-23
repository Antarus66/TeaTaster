import { locale } from '../i18n/format';
import type { Display } from '../components/Result';
import type { Metrics } from '../components/Metadata';
import type { Measurement } from '../design-system/contracts';
import { AromaTree } from './aroma/AromaTree';
import { validateWheel } from './drafts';

export function adapt(wheel: Display['wheel']) {
  try {
    validateWheel(wheel);
    return new AromaTree(wheel.root);
  } catch {
    return null;
  }
}

export function readings(group: Metrics, label: (key: string) => string): Measurement[] {
  const keys = ['temperature', 'volume', 'weight', 'seconds'] as const;
  return keys.flatMap((key) => {
    const value = group[key];
    if (value == null || value === '') return [];
    // Metadata labels carry units in parentheses (English) or after a comma (Ukrainian).
    const [name, unit] = label('ui.' + key)
      .replace(/\)$/, '')
      .split(/, | \(/);
    return [{ key, label: name, value, unit: unit ?? '' }];
  });
}

export function projectReview(result: Display, language: string, label: (key: string) => string) {
  const tree = adapt(result.wheel);
  const leaves = new Map(tree?.leaves().map((leaf) => [leaf.id, leaf]));
  const used = new Map<string, number[]>();
  const groups = [...result.groups]
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
    .map((group) => {
      const number = group.number ?? 0;
      const picks = [...new Set(group.picks)];
      for (const id of picks) {
        const numbers = used.get(id) ?? [];
        numbers.push(number);
        used.set(id, numbers);
      }
      return { number, picks, intensities: group.intensities, fields: readings(group, label) };
    });
  const choices = new Map(
    Array.from(used).flatMap(([id, numbers]) => {
      const leaf = leaves.get(id);
      return leaf
        ? [
            [
              id,
              {
                id,
                numbers,
                label: leaf.label(language),
                color: leaf.getColor(),
              },
            ] as const,
          ]
        : [];
    }),
  );
  const collator = new Intl.Collator(locale(language));
  for (const group of groups) {
    group.picks.sort(
      (a, b) =>
        collator.compare(choices.get(a)?.label ?? '', choices.get(b)?.label ?? '') ||
        a.localeCompare(b),
    );
  }
  const { type_name, producer, year } = result.tea;
  return {
    tree,
    groups,
    choices,
    facts: [type_name, producer, year].filter(Boolean).join(' · '),
    repeats: Array.from(choices.values()).filter((choice) => choice.numbers.length > 1),
  };
}

export function selectReview(model: ReturnType<typeof projectReview>, number: number) {
  const current = number ? model.groups.find((g) => g.number === number) : undefined;
  return {
    active: current?.number ?? 0,
    shown: current ? [current] : model.groups,
    selected: current?.picks ?? Array.from(model.choices.keys()),
  };
}
