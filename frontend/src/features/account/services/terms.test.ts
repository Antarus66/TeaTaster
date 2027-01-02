import { offered } from '#verification/openapi/cases/controls.mjs';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { resetDiscovery } from '@/shared/http';
import { readSession, termsSource } from '@/features/account/services/session';
import { acceptTerms, reviewedDocument, reviewTerms } from '@/features/account/services/terms';

const request = vi.fn<typeof fetch>();
const session = '/api/v2/session/';
const terms = '/api/v2/account/terms/';
const member = {
  id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
  name: 'Owner',
  image: null,
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
  premium_styles: false,
  role: 'member',
};
const choice = {
  kind: 'terms',
  locale: 'en',
  version: '1.0.0',
  digest: 'bcddf2ef67fefc1e7f0702d593f0f91a5cfa1590b2b3408da38f89deea44cbc2',
};
const document = { ...choice, language: 'en', path: '/terms?lang=en&version=1.0.0' };
const required = { state: 'required', version: '1.0.0', receipt: null, documents: [document] };

function response(path: string, data: object) {
  return Response.json(
    { data, ...offered({ path, method: 'GET' }, data) },
    { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
  );
}

async function start() {
  request.mockResolvedValueOnce(response(session, { user: member, csrf: 'test' }));
  const source = termsSource(await readSession());

  if (!source) throw Error('Expected terms');

  request.mockResolvedValueOnce(response(terms, required));
  return reviewTerms(source);
}

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('only an exact local document can be accepted with the offered CSRF action', async () => {
  const review = await start();
  expect(reviewedDocument(review, 'ua')).toBeUndefined();
  expect(reviewedDocument(review, 'en')).toEqual(document);
  request.mockResolvedValueOnce(
    response(terms, {
      ...required,
      state: 'current',
      receipt: { ...choice, accepted_at: '2026-12-27T09:00:00Z' },
    }),
  );
  await acceptTerms(review, 'en');
  const [target, init] = request.mock.calls[2];
  expect(target).toEqual(terms);
  expect(init?.method).toEqual('POST');
  expect(new Headers(init?.headers).get('X-CSRFToken')).toEqual('test');
  expect(JSON.parse(String(init?.body))).toEqual({ ...choice, accepted: true });
});

test('missing choices, changed digests and another owner cannot authorize a write', async () => {
  const review = await start();
  await expect(acceptTerms(review, 'ua')).rejects.toThrow();
  const changed = structuredClone(review);
  changed.data.documents[0].digest = '0'.repeat(64);
  expect(reviewedDocument(changed, 'en')).toBeUndefined();
  request.mockResolvedValueOnce(response(session, { user: null, csrf: 'guest' }));
  expect(termsSource(await readSession())).toBeUndefined();
  await expect(acceptTerms(review, 'en')).rejects.toThrow();
  expect(request).toHaveBeenCalledTimes(3);
});

test('a stale action reports 409 without replay, even after an earlier valid review', async () => {
  const review = await start();
  request.mockResolvedValueOnce(
    Response.json(
      {
        type: 'urn:tea-taster:problem:draft-conflict',
        status: 409,
        title: 'Conflict',
        detail: 'Changed',
      },
      { status: 409, headers: { 'Content-Type': 'application/problem+json' } },
    ),
  );
  await expect(acceptTerms(review, 'en')).rejects.toMatchObject({ status: 409 });
  expect(request).toHaveBeenCalledTimes(3);
});

test('an incomplete success cannot confirm acceptance', async () => {
  const review = await start();
  request.mockResolvedValueOnce(response(terms, { ...required, state: 'current' }));
  await expect(acceptTerms(review, 'en')).rejects.toThrow();
});
