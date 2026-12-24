import { relative } from 'node:path';

export function unitCases(cases) {
  return cases.map(({ name, file }) => relative('.', file) + ' | ' + name);
}

export function unitResults(report) {
  return report.testResults.flatMap((file) =>
    file.assertionResults.map((test) => ({
      id: relative('.', file.name) + ' | ' + test.fullName.trim(),
      passed: test.status === 'passed',
    })),
  );
}

export function journeys(report, root) {
  if (report.errors.length) throw Error(report.errors[0].message);
  const items = [];
  function collect(suite, parents) {
    for (const spec of suite.specs)
      for (const test of spec.tests) {
        items.push({
          id: [root + '/' + spec.file, ...parents, spec.title, test.projectName]
            .filter(Boolean)
            .join(' | '),
          passed: test.status === 'expected' && test.results.at(-1)?.status === 'passed',
        });
      }
    for (const child of suite.suites ?? []) collect(child, [...parents, child.title]);
  }
  for (const suite of report.suites) collect(suite, []);
  return items;
}

// Consume occurrences so repeated titles cannot hide a missing test.
export function compare(expected, actual, moves = {}) {
  const available = new Map();
  for (const entry of actual) {
    const id = typeof entry === 'string' ? entry : entry.id;
    if (typeof entry !== 'string' && !entry.passed) throw Error('COVERAGE failed or skipped ' + id);
    available.set(id, (available.get(id) ?? 0) + 1);
  }
  const missing = [];
  for (const item of expected) {
    const [file, ...rest] = item.split(' | ');
    const id = [moves[file] ?? file, ...rest].join(' | ');
    if (!available.get(id)) missing.push(id);
    else available.set(id, available.get(id) - 1);
  }
  if (missing.length) throw Error('COVERAGE restore missing identities\n' + missing.join('\n'));
}
