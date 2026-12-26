type FieldError = { pointer: string; code: string };
type Problem = {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors?: FieldError[];
};

export class Failure extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly problem?: Problem,
    public readonly retryAfter?: string,
  ) {
    super(message);
  }
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fieldError(value: unknown): value is FieldError {
  return (
    record(value) &&
    Object.keys(value).every((key) => key === 'pointer' || key === 'code') &&
    typeof value.pointer === 'string' &&
    /^(?:\/[a-zA-Z0-9_-]+)*$/.test(value.pointer) &&
    typeof value.code === 'string' &&
    /^[a-z][a-z0-9_-]*$/.test(value.code)
  );
}

// Keep failure handling independent of the success type and validation mode.
// Only project documented fields. Never include extensions such as instance or input.
function readProblem(response: Response, value: unknown): Problem | undefined {
  const media = response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();

  if (media !== 'application/problem+json' || !record(value)) return;

  const { type, title, status, detail, errors } = value;
  const allowed = ['type', 'title', 'status', 'detail', 'errors'];

  if (
    !Object.keys(value).every((key) => allowed.includes(key)) ||
    typeof type !== 'string' ||
    !/^urn:tea-taster:problem:[a-z0-9-]+$/.test(type) ||
    typeof title !== 'string' ||
    !title.trim() ||
    status !== response.status ||
    typeof detail !== 'string' ||
    !detail.trim()
  ) {
    return;
  }

  const problem = { type, title, status, detail };

  if (errors === undefined) return problem;

  if (!Array.isArray(errors) || !errors.every(fieldError)) return;

  return { ...problem, errors: errors.map(({ pointer, code }) => ({ pointer, code })) };
}

function retryGuidance(headers: Headers) {
  const value = headers.get('retry-after');

  if (!value) return;

  if (/^\d+$/.test(value)) return value;

  const date = new Date(value);

  if (Number.isFinite(date.getTime()) && date.toUTCString() === value) return value;
}

export function responseFailure(response: Response, version: 'v1' | 'v2', data?: unknown) {
  const { status, statusText, headers } = response;
  const retryAfter = retryGuidance(headers);

  if (version === 'v2') {
    const problem = readProblem(response, data);
    return new Failure(status, problem?.detail ?? 'HTTP ' + status, problem, retryAfter);
  }

  const detail = record(data) ? data.detail : null;
  const message = typeof detail === 'string' && detail ? detail : JSON.stringify(data);
  return new Failure(status, message ?? statusText, undefined, retryAfter);
}
