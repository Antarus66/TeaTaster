import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { load } from 'js-yaml';

import { features, limits, skills } from '#verification/architecture/policy.mjs';

export function verifySkills(root = resolve('..'), read = (path) => readFileSync(path, 'utf8')) {
  const config = 'openspec/config.yaml';
  const agent = 'frontend/AGENTS.md';
  const guide = 'frontend/ARCHITECTURE.md';
  const get = (name) => read(resolve(root, name));
  const fail = (file, why) => {
    throw Error('SKILL ' + file + ' ' + why);
  };
  const yaml = load(get(config));
  const pages = {
    'AGENTS.md': get('AGENTS.md'),
    [agent]: get(agent),
    [guide]: get(guide),
    [config]: yaml.context,
  };

  for (const [index, name] of skills.entries()) {
    const file = '.agents/skills/' + name + '/SKILL.md';

    if (!get(file).startsWith('---\nname: ' + name + '\n')) {
      fail(file, 'restore skill name ' + name);
    }

    for (const [page, text] of Object.entries(pages)) {
      const lines = text.split('\n').filter((line) => line.includes(name + '/SKILL.md'));
      const ref = lines[0]?.match(/[^(\s]+\/SKILL\.md/)?.[0];
      const priority = ['first', 'second'][index];

      if (
        lines.length !== 1 ||
        !lines[0].startsWith(index + 1 + '. ') ||
        !lines[0].includes(priority) ||
        !ref ||
        resolve(root, page === config ? '.' : dirname(page), ref) !== resolve(root, file)
      ) {
        fail(page, 'link ' + file + ' ' + priority);
      }

      if (page !== guide && !text.includes(page === agent ? '(ARCHITECTURE.md)' : guide)) {
        fail(page, 'link ' + guide);
      }
    }
  }

  for (const rules of [
    ...['proposal', 'design', 'tasks'].map((key) => yaml.rules[key]),
    yaml.operations.apply.guidance,
  ]) {
    if (!rules.some((rule) => rule.includes('For frontend work') && rule.includes(guide))) {
      fail(config, 'restore frontend guidance');
    }
  }

  const required = [
    ...features.map((feature) => '| ' + feature + ' |'),
    limits.files + ' direct JS',
    limits.width + ' direct subdirectories',
    limits.depth + ' levels below a feature',
    limits.component + ' physical component lines',
    limits.max + ' component lines',
    limits.fn + ' production function lines',
    limits.markup + ' lines per outer JSX block',
  ];

  for (const item of required) {
    if (!pages[guide].includes(item)) fail(guide, 'document ' + item);
  }
}
