import { mode } from '@/shared/http/validation/policy';
import { operations } from '@/shared/http/validation/validators.mjs';

type ResponseKey = { method: string; path: string; status: number; media: string | null };
type SchemaIssue = {
  keyword: string;
  schemaPath: string;
  instancePath: string;
  params: { type?: string };
};
type Validator = ((value: unknown) => boolean) & {
  errors?: SchemaIssue[] | null;
};
type Operation = Omit<ResponseKey, 'status'> & { status: string; validate: Validator | null };

export type ContractEvent = ResponseKey & {
  outcome: 'valid' | 'empty' | 'gap' | 'invalid' | 'unmatched';
  rule?: string;
  schemaPath?: string;
  expected?: string;
  received?: string;
};

export class ContractError extends Error {
  constructor() {
    super('Unexpected server response');
  }
}

type Observer = (event: ContractEvent) => void;
const observers = new Set<Observer>();

export function observeContracts(observer: Observer) {
  observers.add(observer);
  return () => {
    observers.delete(observer);
  };
}

const routes: Operation[] = operations;
const parameter = /^\{[^/{}]+\}$/;
const templates = Array.from(new Set(routes.map((route) => route.path)))
  .map((path) => ({ path, parts: path.split('/') }))
  .sort(
    (a, b) =>
      a.parts.filter((part) => parameter.test(part)).length -
      b.parts.filter((part) => parameter.test(part)).length,
  );

function templateFor(path: string) {
  const parts = path.split(/[?#]/, 1)[0].split('/');
  return templates.find(
    (template) =>
      template.parts.length === parts.length &&
      template.parts.every((part, index) =>
        parameter.test(part) ? parts[index] !== '' : part === parts[index],
      ),
  )?.path;
}

function safeKey(key: ResponseKey): ResponseKey {
  const method = key.method.toUpperCase();
  const media = key.media?.split(';', 1)[0].trim().toLowerCase() || null;
  return {
    method: routes.some((route) => route.method === method) ? method : 'unknown',
    path: templateFor(key.path) ?? 'unknown',
    status: key.status,
    media: !media || routes.some((route) => route.media === media) ? media : 'other',
  };
}

function statusRoutes({ method, path, status }: ResponseKey) {
  const variants = routes.filter((route) => route.method === method && route.path === path);

  for (const key of [String(status), Math.floor(status / 100) + 'XX', 'default']) {
    const matches = variants.filter((route) => route.status === key);

    if (matches.length) return matches;
  }

  return [];
}

function knownConflict({ method, path, status }: ResponseKey) {
  return (
    status === 409 &&
    ((method === 'POST' && path === '/api/v1/tastings/') ||
      (['POST', 'PATCH', 'DELETE'].includes(method) && path === '/api/v1/tastings/{id}/share/'))
  );
}

type ParseIssue = 'invalid-json' | 'missing-body';

// Follow the JSON pointer locally. Never include a map key or the value in an event.
function categories(issue: SchemaIssue | undefined, value: unknown) {
  if (issue?.keyword !== 'type') return {};

  for (const segment of issue.instancePath.split('/').slice(1)) {
    const key = segment.replaceAll('~1', '/').replaceAll('~0', '~');

    if (!value || typeof value !== 'object' || !Object.hasOwn(value, key)) return {};

    value = Reflect.get(value, key);
  }

  return {
    expected: issue.params.type,
    received: value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value,
  };
}

function inspect(key: ResponseKey, value: unknown, issue?: ParseIssue): ContractEvent {
  const variants = statusRoutes(key);

  if (knownConflict(key) && !variants.some((variant) => variant.validate)) {
    return { ...key, outcome: 'gap', rule: 'undocumented-conflict' };
  }

  if (!variants.length) return { ...key, outcome: 'unmatched', rule: 'missing-contract' };

  if (key.status === 204 && variants.some((v) => !v.media && !v.validate) && value === undefined) {
    return { ...key, outcome: 'empty' };
  }

  if (issue) return { ...key, outcome: 'invalid', rule: issue };

  const validator = variants.find((variant) => variant.media === key.media)?.validate;

  if (!validator) return { ...key, outcome: 'invalid', rule: 'unexpected-representation' };

  if (validator(value)) return { ...key, outcome: 'valid' };

  // schemaPath only names the compiled contract. instancePath and params can contain user input.
  const problem = validator.errors?.[0];
  return {
    ...key,
    outcome: 'invalid',
    rule: problem?.keyword ?? 'schema',
    schemaPath: problem?.schemaPath,
    ...categories(problem, value),
  };
}

export function checkResponse(
  key: ResponseKey,
  value: unknown,
  policy: typeof mode = mode,
  issue?: ParseIssue,
) {
  if (policy === 'off') return;

  const event = inspect(safeKey(key), value, issue);

  for (const observer of observers) observer(event);

  if (event.outcome === 'valid' || event.outcome === 'empty') return;

  if (policy === 'warn') console.warn('API contract', event);

  if (policy === 'strict' && key.status >= 200 && key.status < 300) throw new ContractError();
}
