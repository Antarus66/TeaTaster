import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Independent of production metadata and of the OpenSpec archive location.
export const { rows, prints } = JSON.parse(
  readFileSync(new URL('./originals.json', import.meta.url)),
);
export const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

export function originals(row, view) {
  return [row.views[view], ...Object.values(row.versions[view] ?? {})];
}

export const stories = [
  ...new Set(
    rows
      .flatMap((row) => Object.keys(row.views).flatMap((view) => originals(row, view)))
      .filter((id) => !id.startsWith('print:')),
  ),
];

export function verifyIndex(entries, actual) {
  const available = new Set();

  for (const { id } of entries) {
    if (available.has(id)) throw Error('Duplicate story ' + id);

    available.add(id);
  }

  for (const [file, digest] of Object.entries(prints)) {
    if (actual[file] !== digest) throw Error('Missing or changed print ' + file);
  }

  for (const story of stories) {
    if (!available.has(story.split('&')[0])) throw Error('Missing story ' + story);
  }
}

// A newly added destination cannot compensate for a lost one in another view.
export function verifyRows(rendered) {
  const names = rendered.map((row) => row.name);

  if (new Set(names).size !== names.length) throw Error('Duplicate design');

  for (const row of rows) {
    const current = rendered.find(({ name }) => name === row.name);

    if (!current || current.stage !== row.stage) throw Error('Missing design ' + row.name);

    if (row.stage === 'edition') {
      const expected = row.name === 'Tea Room' ? 'TeaRoom' : 'TeaWheel';

      if (current.collection !== expected) throw Error(row.name + ' requires ' + expected);
    }

    for (const [view, initial] of Object.entries(row.views)) {
      const version = current.versions[view] ?? {};

      if (![current.views[view], ...Object.values(version)].includes(initial)) {
        throw Error(row.name + ' ' + view + ' missing ' + initial);
      }

      for (const [label, target] of Object.entries(row.versions[view] ?? {})) {
        if (version[label] !== target) {
          throw Error(row.name + ' ' + view + ' ' + label + ' needs ' + target);
        }
      }
    }
  }
}
