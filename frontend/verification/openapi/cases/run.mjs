import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { checkExamples, checkClientTests } from '#verification/openapi/cases/check.mjs';
import { assertPair, files } from '#verification/openapi/pair.mjs';

assertPair();
const { operations } = createRequire(import.meta.url)(resolve(files.validators));
const count = checkExamples(operations);
console.log(
  'Verified',
  count,
  'response cases including',
  operations.filter((row) => row.validate).length,
  'JSON validators',
);

const result = spawnSync(
  process.execPath,
  [
    'node_modules/vitest/vitest.mjs',
    'run',
    'src/shared/http/client.test.ts',
    'src/shared/http/clientV2.test.ts',
    '--environment',
    'jsdom',
    '--reporter=json',
  ],
  { encoding: 'utf8', env: { ...process.env, NEXT_PUBLIC_API_VALIDATION: 'strict' } },
);

if (result.status !== 0) {
  throw Error(
    'Client verification failed. Run npx vitest run src/shared/http/client.test.ts --environment jsdom',
  );
}

console.log('Verified', checkClientTests(JSON.parse(result.stdout)), 'strict transport tests');
