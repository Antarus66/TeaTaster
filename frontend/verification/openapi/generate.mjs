import { fetchSchema } from '#verification/openapi/document.mjs';
import { generate } from '#verification/openapi/compile.mjs';
import { report } from '#verification/openapi/inventory.mjs';
import { check, publish } from '#verification/openapi/pair.mjs';

try {
  const args = process.argv.slice(2);

  if (args.length > 1 || (args.length === 1 && args[0] !== '--check')) {
    throw Error('Unsupported command options');
  }

  const source = await fetchSchema(process.env.TEA_SCHEMA_PORT);
  const output = await generate(source);

  report(output.rows);

  if (args.length) check(output);
  else publish(output);
} catch (error) {
  console.error('OpenAPI', error.message);

  if (!error.message.includes('npm run api:generate')) {
    console.error('Review the development contract and retry npm run api:generate.');
  }

  process.exitCode = 1;
}
