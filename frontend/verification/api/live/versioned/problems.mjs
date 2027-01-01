import { strict as assert } from 'node:assert';
import { STATUS_CODES } from 'node:http';

const problems = {
  400: ['invalid-input', 'Check the submitted data.'],
  403: ['forbidden', 'Access to this resource is denied.'],
  404: ['not-found', 'The requested resource is unavailable.'],
  406: ['not-acceptable', 'Request application/json.'],
  409: ['conflict', 'Refresh the resource before continuing.'],
  412: ['precondition-failed', 'The supplied version did not match.'],
  415: ['unsupported-media-type', 'Send application/json.'],
  429: ['too-many-requests', 'Wait before making another request.'],
  428: ['precondition-required', 'Supply the current version.'],
  503: ['unavailable', 'The service is temporarily unavailable.'],
};

export function checkProblem({ method, path, status }, data) {
  const [kind, detail] =
    method === 'POST' && path === '/api/v2/tastings/' && status === 409
      ? ['draft-conflict', 'The draft was saved with different content.']
      : problems[status];
  const { errors, ...base } = data;
  assert.deepEqual(base, {
    type: 'urn:tea-taster:problem:' + kind,
    title: STATUS_CODES[status],
    status,
    detail,
  });

  if (errors !== undefined) {
    assert.equal(status, 400);
    assert.ok(errors.length);

    for (const field of errors) {
      assert.deepEqual(Object.keys(field).sort(), ['code', 'pointer']);
      assert.match(field.pointer, /^\/[a-z_]+$/);
      assert.match(field.code, /^[a-z_]+$/);
    }
  }
}
