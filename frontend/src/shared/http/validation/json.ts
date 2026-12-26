// JSON.parse keeps the last of duplicate names. A control must have a
// single meaning even when two escaped spellings decode to the same key.
export function rejectDuplicateNames(text: string) {
  const keys: Set<string>[] = [];

  for (const token of text.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
    const value = token[0];

    if (value === '{') {
      keys.push(new Set());
    } else if (value === '}') {
      keys.pop();
    } else if (value.endsWith(':')) {
      const field: unknown = JSON.parse(value.slice(0, -1));
      const object = keys.at(-1);

      if (!object || typeof field !== 'string' || object.has(field)) {
        throw Error('Ambiguous response');
      }

      object.add(field);
    }
  }
}
