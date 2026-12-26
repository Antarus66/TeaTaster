import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { load } from 'js-yaml';

import { features, limits, skills } from '#verification/architecture/policy.mjs';

export function verifySkills(root = resolve('..'), read = (path) => readFileSync(path, 'utf8')) {
  const config = 'openspec/config.yaml';
  const agent = 'frontend/AGENTS.md';
  const guide = 'frontend/ARCHITECTURE.md';
  const fail = (file, why) => {
    throw Error('SKILL ' + file + ' ' + why);
  };
  const get = (name) => {
    try {
      return read(resolve(root, name));
    } catch {
      fail(name, 'restore the required file');
    }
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

  apiSkill(get, fail, pages, yaml);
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

// This skill applies to API work on either side of the HTTP boundary. It has
// no priority in the ordered pair of frontend quality guides.
function apiSkill(get, fail, pages, yaml) {
  const name = 'tea-taster-api-types';
  const base = '.agents/skills/' + name + '/';
  const skill = base + 'SKILL.md';
  const text = get(skill);
  const metadata = load(text.match(/^---\n([\s\S]+?)\n---\n/)?.[1] ?? '');

  if (metadata?.name !== name || !metadata.description?.includes('runtime')) {
    fail(skill, 'restore the API skill name and runtime validation triggers');
  }

  for (const [file, terms] of [
    ['runtime.md', ['NEXT_PUBLIC_API_VALIDATION', 'strict', 'warn', 'off', 'receipt']],
    ['troubleshooting.md', ['drf-spectacular', 'nullable', '409', '204', 'multipart']],
  ]) {
    if (!text.includes('](' + file + ')')) fail(skill, 'link ' + file);

    const reference = get(base + file);

    for (const term of terms) {
      if (!reference.includes(term)) fail(base + file, 'restore guidance for ' + term);
    }
  }

  const guides = { ...pages, 'backend/AGENTS.md': get('backend/AGENTS.md') };
  const required = ['npm run api:generate', 'npm run api:test', 'npm run api:verify'];

  for (const [file, body] of Object.entries(guides)) {
    const link =
      file === 'openspec/config.yaml'
        ? skill
        : '](' + (file.includes('/') ? '../' : '') + skill + ')';

    if (!body.includes(link)) fail(file, 'link ' + skill);

    for (const command of required) {
      if (!body.includes(command)) fail(file, 'require ' + command);
    }
  }

  for (const [stage, rules] of Object.entries({
    proposal: yaml.rules.proposal,
    design: yaml.rules.design,
    tasks: yaml.rules.tasks,
    apply: yaml.operations.apply.guidance,
  })) {
    const gate = rules.find((rule) => rule.includes(skill));
    const commands = ['tasks', 'apply'].includes(stage) ? required : ['npm run api:verify'];

    if (!gate || !commands.every((command) => gate.includes(command))) {
      fail('openspec/config.yaml', 'restore the API verification task in ' + stage);
    }
  }

  const manifest = 'frontend/package.json';
  const scripts = JSON.parse(get(manifest)).scripts;
  const entries = {
    'api:generate': 'node verification/openapi/generate.mjs',
    'api:check': 'node verification/openapi/generate.mjs --check',
    'api:test': 'node verification/openapi/cases/run.mjs',
    'api:verify': 'node verification/api/verify.mjs',
  };

  for (const [command, script] of Object.entries(entries)) {
    if (!text.includes('npm run ' + command)) fail(skill, 'document npm run ' + command);

    if (scripts[command] !== script) fail(manifest, 'restore ' + command + ' as ' + script);

    const entry = 'frontend/' + script.split(' ')[1];

    if (!get(entry).trim()) fail(entry, 'restore the implementation of ' + command);
  }
}
