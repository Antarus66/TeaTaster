import { expect, test } from 'vitest';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

import { verifySkills } from '#verification/architecture/skills.mjs';
import { skills } from '#verification/architecture/policy.mjs';

const root = resolve('..');

function edit(file, transform) {
  return () =>
    verifySkills(root, (path) => {
      const text = readFileSync(path, 'utf8');
      return path === resolve(root, file) ? transform(text) : text;
    });
}

test('repository and mixed instructions resolve offline', () => {
  verifySkills();
  const yaml = readFileSync('../openspec/config.yaml', 'utf8');
  expect(yaml).toContain('python3 testing/backend/verify.py');
  expect(yaml).toContain('archive:');
  expect(
    edit('frontend/ARCHITECTURE.md', (s) =>
      s.replace('100 lines per outer', '120 lines per outer'),
    ),
  ).toThrow('SKILL');
  expect(edit('frontend/ARCHITECTURE.md', (s) => s.replace('7 direct JS', '8 direct JS'))).toThrow(
    'SKILL',
  );
});

for (const skill of skills) {
  const file = '.agents/skills/' + skill + '/SKILL.md';

  test('rejects missing and misnamed ' + skill, () => {
    expect(
      edit(file, () => {
        throw Error('missing ' + file);
      }),
    ).toThrow(file);
    expect(edit(file, () => '---\nname: other\n')).toThrow('SKILL');
  });
}

for (const file of [
  'AGENTS.md',
  'frontend/AGENTS.md',
  'frontend/ARCHITECTURE.md',
  'openspec/config.yaml',
]) {
  test('checks order and resolution at ' + file, () => {
    expect(
      edit(file, (s) =>
        s.replace('.agents/skills/frontend-fundamentals', 'wrong/frontend-fundamentals'),
      ),
    ).toThrow('SKILL');
    expect(edit(file, (s) => s.replace(/^1\. \[Frontend|1\. Read/m, '2. Read'))).toThrow('SKILL');
  });
}
