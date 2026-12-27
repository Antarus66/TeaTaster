import { offered } from '#verification/openapi/cases/controls.mjs';
import { navigate, resetDiscovery } from '@/shared/http';
import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';

import i18n from '@/shared/i18n';
import Home from '@/features/shell/components/Home/Home';

const { start, preview } = vi.hoisted(() => ({
  start: vi.fn(),
  preview: vi.fn(({ aromaTree }) => aromaTree.leaves()[0].name),
}));

vi.mock('next/dynamic', () => ({ default: () => preview }));
vi.mock('@/features/account', () => ({ useSession: () => ({ user: null }) }));
vi.mock('@/features/history', () => ({}));
vi.mock('@/features/tasting', () => ({ useDraft: () => ({ ready: true, start }) }));
vi.mock('@/shared/hooks', () => ({ useSquare: () => ({ size: 320 }) }));

const leaf = {
  id: 'd2717fbe-9c4a-4a80-aa4a-fd7a0149e364',
  kind: 'leaf',
  en: 'Jasmine',
  ua: 'Жасмин',
  color: '',
};
const wheel = {
  id: 1,
  published: '2026-01-01T10:00:00Z',
  revision: 2,
  root: { color: '', children: [leaf] },
};

function response(data, path = 'wheels/current/') {
  return Response.json(
    { data, ...offered({ path: '/api/v2/' + path, method: 'GET' }, data) },
    {
      headers: { 'Content-Type': 'application/vnd.tea-taster+json' },
    },
  );
}

beforeEach(async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(response({ user: null, csrf: 'test' }, 'session/')),
  );
  await navigate('v2_session');
});

afterEach(() => {
  resetDiscovery();
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

test('guest preview loads the published wheel and starts with its selected aroma', async () => {
  const read = vi.fn().mockResolvedValue(response(wheel));
  vi.stubGlobal('fetch', read);
  render(<Home />);
  await screen.findByText('Jasmine');
  expect(read).toHaveBeenCalledExactlyOnceWith(
    '/api/v2/wheels/current/',
    expect.objectContaining({ method: 'GET' }),
  );
  const [props] = preview.mock.calls[0];
  expect(props.preview).toBe(true);
  props.onPick(props.aromaTree.leaves()[0]);
  expect(start).toHaveBeenCalledExactlyOnceWith(undefined, leaf.id);
});

test('a schema-valid but malformed root leaves the preview unavailable', async () => {
  const root = { ...wheel.root, children: [leaf, leaf] };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ ...wheel, root })));
  render(<Home />);
  expect((await screen.findByRole('alert')).textContent).toBe(i18n.t('ui.wheelMissing'));
  expect(preview).not.toHaveBeenCalled();
});

test('a late response cannot reopen the preview after unmount', async () => {
  const deferred = Promise.withResolvers();
  vi.stubGlobal('fetch', vi.fn().mockReturnValue(deferred.promise));
  const { unmount } = render(<Home />);
  expect(screen.getByText(i18n.t('ui.loading'))).toBeDefined();
  unmount();
  await act(async () => deferred.resolve(response(wheel)));
  expect(preview).not.toHaveBeenCalled();
});
