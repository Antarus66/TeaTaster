import { afterEach, expect, test, vi } from 'vitest';

import { documentSubstitutions, publicIdentity } from '@/shared/constants/identity';
import { publicBuildSnapshot, readPublicIdentity } from '@/shared/constants/publicProfile';
import { fresh, key, load, write } from '@/features/tasting/services/drafts';

const fields = {
  TEA_PUBLIC_DISPLAY_NAME: 'Tea Archive',
  TEA_PUBLIC_ORIGIN: 'https://tea.demo.cz',
  TEA_PUBLIC_SUPPORT_EMAIL: 'help@tea.demo.cz',
  TEA_PUBLIC_PRIVACY_EMAIL: 'privacy@tea.demo.cz',
  TEA_PUBLIC_OPERATOR_NAME: 'Operator',
  TEA_PUBLIC_RIGHTS_HOLDER: 'Author',
};

afterEach(() => {
  localStorage.clear();
  vi.unstubAllEnvs();
  vi.resetModules();
});

test('local defaults work only without a release origin or partial public inputs', () => {
  expect(publicIdentity.displayName).toBe('Tea Taster');
  expect(() => readPublicIdentity({}, fields.TEA_PUBLIC_ORIGIN)).toThrow();
  expect(() => readPublicIdentity({ TEA_PUBLIC_DISPLAY_NAME: 'Partial' })).toThrow();

  for (const name of Object.keys(fields)) {
    expect(() => readPublicIdentity({ ...fields, [name]: undefined })).toThrow();
  }
});

test('release rejects noncanonical or mismatched origins and placeholder contacts', () => {
  for (const origin of [
    'http://tea.demo.cz',
    'https://user@tea.demo.cz',
    'https://tea.demo.cz/',
    'https://tea.demo.cz/about',
    'https://tea.demo.cz?x',
    'https://tea.demo.cz#x',
    'https://127.0.0.1',
    'https://demo.local',
    'https://localhost',
    'https://tea..cz',
    'https://example.com',
  ]) {
    expect(() => readPublicIdentity({ ...fields, TEA_PUBLIC_ORIGIN: origin })).toThrow();
  }

  expect(() => readPublicIdentity(fields, 'https://different.demo.cz')).toThrow();
  expect(() =>
    readPublicIdentity({ ...fields, TEA_PUBLIC_SUPPORT_EMAIL: 'support@example.com' }),
  ).toThrow();
  expect(() => readPublicIdentity({ ...fields, TEA_PUBLIC_PRIVACY_EMAIL: 'no email' })).toThrow();
});

test('build snapshot excludes secrets including unrelated public-looking variables', () => {
  const privateInputs = {
    GITHUB_SECRET: 'sentinel',
    TEA_PUBLIC_TOKEN: 'sentinel',
    TEA_PUBLIC_ADDRESS: 'sentinel',
  };
  const snapshot = publicBuildSnapshot({
    ...fields,
    ...privateInputs,
    PUBLIC_ORIGIN: fields.TEA_PUBLIC_ORIGIN,
  });
  expect(snapshot).not.toContain('sentinel');
  expect(JSON.parse(snapshot)).toEqual(fields);
  expect(readPublicIdentity({ ...fields, ...privateInputs })).not.toHaveProperty('business');
});

test('business details require a complete business profile', () => {
  const business = { ...fields, TEA_PUBLIC_BUSINESS_ICO: '00001234' };
  expect(() => readPublicIdentity(business)).toThrow();
  const identity = readPublicIdentity({
    ...business,
    TEA_PUBLIC_BUSINESS_ADDRESS: 'Prague',
    TEA_PUBLIC_BUSINESS_REGISTRY: 'Sample registry',
  });
  expect(documentSubstitutions(identity)).toMatchObject({
    ico: '00001234',
    address: 'Prague',
    registry: 'Sample registry',
  });
});

test('same-origin rename preserves the original notice, stored owner and draft', async () => {
  const previous = readPublicIdentity(fields);
  const oldNotice = documentSubstitutions(previous);
  const bytes = JSON.stringify(oldNotice);
  const draft = fresh(
    'owner',
    {
      id: 1,
      revision: 1,
      published: '2026-01-01',
      root: { color: '', children: [{ id: 'a', kind: 'leaf', color: '', en: 'Tea', ua: 'Чай' }] },
    },
    new Date().toISOString(),
  );
  write({ schema: 4, slots: { owner: [draft] } });
  const saved = localStorage.getItem('tea.drafts');
  vi.stubEnv(
    'TEA_IDENTITY_SNAPSHOT',
    publicBuildSnapshot({ ...fields, TEA_PUBLIC_DISPLAY_NAME: 'Fresh Tea' }),
  );
  const { publicIdentity: renamed } = await import('@/shared/constants/identity');
  expect(documentSubstitutions(renamed)).toEqual({ ...oldNotice, displayName: 'Fresh Tea' });
  expect(Object.isFrozen(oldNotice)).toBe(true);
  expect(JSON.stringify(oldNotice)).toBe(bytes);
  expect(load().slots.owner).toEqual([draft]);
  expect(key).toBe('tea.drafts');
  expect(localStorage.getItem(key)).toBe(saved);
});
