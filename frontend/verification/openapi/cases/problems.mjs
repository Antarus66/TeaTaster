// These values are independent of the generated schema. Domain tests also
// verify that each response uses the problem type for its concrete failure.
export function problemExample(method, path, status, code, title) {
  const valid = {
    type: 'urn:tea-taster:problem:' + code,
    title,
    detail: 'Request failed.',
    status,
  };
  return {
    method,
    path,
    status: String(status),
    media: 'application/problem+json',
    valid: [valid],
    invalid: [
      { ...valid, status: String(status) },
      { ...valid, status: 200 },
      { ...valid, title: null },
      { ...valid, type: 'https://invalid.invalid/' },
      { ...valid, errors: [{ pointer: 42, code: 'invalid' }] },
      { ...valid, instance: '/private' },
    ],
  };
}
