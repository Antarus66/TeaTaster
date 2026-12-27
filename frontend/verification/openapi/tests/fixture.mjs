export const route = '/api/v2/tastings/{id}/sharing/';
export const path = '/api/v2/extra/';
export const json = 'application/json';

export function response(schema) {
  return { description: 'Synthetic', content: { [json]: { schema } } };
}

export function fixture() {
  const member = { $ref: '#/components/schemas/Account' };
  const wheel = response({ $ref: '#/components/schemas/Wheel' });
  const conflict = {
    operationId: 'v2_update_sharing',
    responses: { 409: response({ type: 'string' }) },
  };

  return structuredClone({
    info: { title: 'Tea Taster', version: '1.0' },
    openapi: '3.0.3',
    paths: {
      '/api/v2/wheels/current/': {
        get: { operationId: 'v2_current_wheel', responses: { 200: wheel } },
      },
      '/api/v2/wheels/{id}/': {
        get: { operationId: 'v2_pinned_wheel', responses: { 200: wheel } },
      },
      '/api/v2/tastings/{id}/': {
        get: { operationId: 'v2_tasting_detail', responses: { 200: wheel } },
        patch: { operationId: 'v2_correct_tasting', responses: { 200: wheel } },
      },
      '/api/v2/public/tastings/{token}/': {
        get: {
          operationId: 'v2_public_tasting',
          responses: { 200: response({ $ref: '#/components/schemas/PublicWheel' }) },
        },
      },
      '/api/v2/trash/purges/': {
        post: {
          operationId: 'v2_purge',
          responses: {
            204: { description: 'Empty' },
            400: response({ type: 'object', additionalProperties: { type: 'string' } }),
          },
        },
      },
      '/api/v2/tastings/': {
        post: { operationId: 'v2_save_tasting', responses: { 201: response({ type: 'integer' }) } },
      },
      '/api/v2/session/': {
        get: {
          operationId: 'v2_session',
          responses: { 200: response({ $ref: '#/components/schemas/Session' }) },
        },
      },
      [route]: { patch: conflict },
      [path]: {
        get: { operationId: 'v2_extra', responses: { 200: response({ type: 'string' }) } },
      },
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
