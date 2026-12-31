// Independent of the schema. The live checks also compare the concrete error type.
const problems = {
  400: ['invalid-input', 'Bad Request', 'Check the submitted data.'],
  403: ['forbidden', 'Forbidden', 'Access to this resource is denied.'],
  404: ['not-found', 'Not Found', 'The requested resource is unavailable.'],
  406: ['not-acceptable', 'Not Acceptable', 'Request application/json.'],
  409: ['conflict', 'Conflict', 'Refresh the resource before continuing.'],
  412: ['precondition-failed', 'Precondition Failed', 'The supplied version did not match.'],
  415: ['unsupported-media-type', 'Unsupported Media Type', 'Send application/json.'],
  429: ['too-many-requests', 'Too Many Requests', 'Wait before making another request.'],
  428: ['precondition-required', 'Precondition Required', 'Supply the current version.'],
  503: ['unavailable', 'Service Unavailable', 'The service is temporarily unavailable.'],
};

export function problemExample(method, path, status, pointer) {
  const draftConflict = status === 409 && method === 'POST' && path === '/api/v2/tastings/';
  const [code, title, detail] = draftConflict
    ? ['draft-conflict', 'Conflict', 'The draft was saved with different content.']
    : problems[status];
  const valid = {
    type: 'urn:tea-taster:problem:' + code,
    title,
    detail,
    status,
  };
  const values = [valid];

  if (status === 400 && pointer) {
    values.push({ ...valid, errors: [{ pointer, code: 'invalid' }] });
  }

  return {
    method,
    path,
    status: String(status),
    media: 'application/problem+json',
    valid: values,
    invalid: [
      { ...valid, status: String(status) },
      { ...valid, status: 200 },
      { ...valid, title: null },
      { ...valid, detail: 1 },
      { ...valid, type: 'https://invalid.invalid/' },
      { ...valid, errors: [{ pointer: 42, code: 'invalid' }] },
      { ...valid, errors: [{ pointer: '/field', code: 'not a code' }] },
      { ...valid, errors: [{ pointer: '/field', code: 'invalid', input: 'private' }] },
      { ...valid, instance: '/private' },
    ],
    invalidPaths: [
      '/status',
      '/status',
      '/title',
      '/detail',
      '/type',
      '/errors/0/pointer',
      '/errors/0/code',
      '/errors/0/input',
      '/instance',
    ],
  };
}
