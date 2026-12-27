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
type Operation = Omit<ResponseKey, 'status'> & {
  status: string;
  validate: Validator | null;
  operation?: string;
};

export type ContractEvent = ResponseKey & {
  outcome: 'valid' | 'empty' | 'invalid' | 'unmatched';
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
const accountReads = new Set(
  routes
    .filter((row) => row.operation === 'v2_account' || row.operation === 'v2_export_account')
    .map((row) => row.path),
);

// Account data must match the closed schema before display or download.
export function isAccountRead({ method, status, path }: ResponseKey) {
  return (
    method.toUpperCase() === 'GET' &&
    status >= 200 &&
    status < 300 &&
    accountReads.has(path.split(/[?#]/, 1)[0])
  );
}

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

// Only expose the match decision. The table remains private, even with validation off.
export function registered(operation: string, method: string, href: string, subject?: string) {
  const path = templateFor(href);

  if (!path || !path.startsWith('/api/v2/')) return false;

  const supplied = href.split('?', 1)[0].split('/');
  const parts = path.split('/');
  const bindings = parts.flatMap((part, index) => (parameter.test(part) ? [supplied[index]] : []));

  if (
    subject === undefined ? bindings.length !== 0 : bindings.length !== 1 || bindings[0] !== subject
  ) {
    return false;
  }

  return routes.some(
    (row) =>
      row.operation === operation &&
      row.method === method &&
      row.path === path &&
      (row.media === 'application/vnd.tea-taster+json' || row.status === '204'),
  );
}

export function knownSuccess(method: string, href: string, status: number) {
  const path = templateFor(href);
  return routes.some(
    (row) =>
      row.method === method &&
      row.path === path &&
      row.status === String(status) &&
      (row.media === 'application/vnd.tea-taster+json' || status === 204),
  );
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

  if (!variants.length) return { ...key, outcome: 'unmatched', rule: 'missing-contract' };

  if (key.status === 204 && variants.some((v) => !v.media && !v.validate) && value === undefined) {
    return { ...key, outcome: 'empty' };
  }

  if (issue) return { ...key, outcome: 'invalid', rule: issue };

  const validator = variants.find((variant) => variant.media === key.media)?.validate;

  if (!validator) return { ...key, outcome: 'invalid', rule: 'unexpected-representation' };

  if (validator(value)) {
    // The shared problem schema permits multiple error statuses. Only the
    // status of this particular HTTP response is correct at the call site.
    if (
      key.media === 'application/problem+json' &&
      (!value || typeof value !== 'object' || !('status' in value) || value.status !== key.status)
    ) {
      return { ...key, outcome: 'invalid', rule: 'problem-status' };
    }

    return { ...key, outcome: 'valid' };
  }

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
  const required = isAccountRead(key);

  if (policy === 'off' && !required) return;

  const event = inspect(safeKey(key), value, issue);

  if (policy !== 'off') {
    for (const observer of observers) observer(event);
  }

  if (event.outcome === 'valid' || event.outcome === 'empty') return;

  if (policy === 'warn') console.warn('API contract', event);

  if (required || (policy === 'strict' && key.status >= 200 && key.status < 300)) {
    throw new ContractError();
  }
}
