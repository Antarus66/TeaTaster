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

const api = '.agents/skills/tea-taster-api-types/';

test('API guidance is conditional and independent of the two ordered frontend skills', () => {
  expect(skills).toEqual(['frontend-fundamentals', 'google-typescript-style']);
  expect(edit(api + 'SKILL.md', (s) => s.replace('name:', 'alias:'))).toThrow('SKILL');
  expect(edit(api + 'SKILL.md', (s) => s.replaceAll('npm run api:check', 'wrong'))).toThrow(
    'SKILL',
  );
  expect(edit('openspec/config.yaml', (s) => s.replace('first for', 'second for'))).toThrow(
    'SKILL',
  );

  for (const file of ['runtime.md', 'troubleshooting.md']) {
    expect(edit(api + 'SKILL.md', (s) => s.replaceAll(file, 'bad.md'))).toThrow(file);
    expect(edit(api + file, () => '')).toThrow(file);
  }

  for (const file of [
    'AGENTS.md',
    'frontend/AGENTS.md',
    'frontend/ARCHITECTURE.md',
    'backend/AGENTS.md',
    'openspec/config.yaml',
  ]) {
    expect(edit(file, (s) => s.replace(api, 'wrong/'))).toThrow(file);
    expect(edit(file, (s) => s.replace('npm run api:verify', 'npm run test'))).toThrow(file);
  }

  for (const stage of ['proposal:', 'design:', 'tasks:', 'guidance:']) {
    expect(
      edit('openspec/config.yaml', (s) => {
        const index = s.indexOf(stage);
        return s.slice(0, index) + s.slice(index).replace(api, 'missing/');
      }),
    ).toThrow('openspec/config.yaml');
  }
});

test('rejects renamed or miswired API commands before reaching the gateway', () => {
  for (const command of ['api:generate', 'api:check', 'api:test', 'api:verify']) {
    expect(
      edit('frontend/package.json', (s) => {
        const data = JSON.parse(s);
        data.scripts[command] = 'node verification/architecture/index.mjs';
        return JSON.stringify(data);
      }),
    ).toThrow(command);
  }

  expect(edit('frontend/verification/api/verify.mjs', () => '')).toThrow('restore');
});
