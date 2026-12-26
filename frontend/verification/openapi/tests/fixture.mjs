export const route = '/api/v1/tastings/{id}/share/';
export const path = '/api/v1/extra/';
export const json = 'application/json';

export function response(schema) {
  return { description: 'Synthetic', content: { [json]: { schema } } };
}

export function fixture() {
  const member = { $ref: '#/components/schemas/Account' };
  const wheel = response({ $ref: '#/components/schemas/Wheel' });
  const conflict = { responses: { 409: response({ type: 'string' }) } };

  return structuredClone({
    info: { title: 'Tea Taster', version: '1.0' },
    openapi: '3.0.3',
    paths: {
      '/api/v1/wheels/current/': { get: { responses: { 200: wheel } } },
      '/api/v1/wheels/{id}/': { get: { responses: { 200: wheel } } },
      '/api/v1/tastings/{id}/': {
        get: { responses: { 200: wheel } },
        patch: { responses: { 200: wheel } },
      },
      '/api/v1/public/tastings/{token}/': {
        get: { responses: { 200: response({ $ref: '#/components/schemas/PublicWheel' }) } },
      },
      '/api/v1/trash/empty/': {
        post: {
          responses: {
            204: { description: 'Empty' },
            400: response({ type: 'object', additionalProperties: { type: 'string' } }),
          },
        },
      },
      '/api/v1/tastings/': { post: { responses: { 201: response({ type: 'integer' }) } } },
      '/api/v1/session/': {
        get: { responses: { 200: response({ $ref: '#/components/schemas/Session' }) } },
      },
      [route]: { post: conflict, patch: conflict, delete: conflict },
      [path]: { get: { responses: { 200: response({ type: 'string' }) } } },
    },
    components: {
      schemas: {
        Session: {
          type: 'object',
          properties: { user: { allOf: [member], nullable: true }, csrf: { type: 'string' } },
          required: ['user', 'csrf'],
        },
        Account: {
          type: 'object',
          properties: { id: { type: 'string', format: 'uuid' } },
          required: ['id'],
        },
        Wheel: {
          type: 'object',
          properties: { root: { type: 'object', properties: { color: { type: 'string' } } } },
          required: ['root'],
        },
        PublicWheel: {
          type: 'object',
          properties: { root: { type: 'object', properties: { color: { type: 'string' } } } },
          required: ['root'],
        },
      },
    },
  });
}
