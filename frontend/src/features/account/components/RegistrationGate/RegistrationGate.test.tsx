import { offered } from '#verification/openapi/cases/controls.mjs';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import '@/shared/i18n';
import { resetDiscovery } from '@/shared/http';
import { RegistrationGate } from '@/features/account/components/RegistrationGate/RegistrationGate';
import { RegistrationContext } from '@/features/account/hooks/registrationContext';
import { readSession, termsSource } from '@/features/account/services/session';

afterEach(() => {
  cleanup();
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('a member can open account rights without an agreement or a terms request', async () => {
  const user = {
    id: '1063c1a8-a2b7-4ee2-8c94-71fadb8e3441',
    name: 'Owner',
    image: null,
    role: 'member',
  };
  const data = { user, csrf: 'sample' };
  const controls = offered({ path: '/api/v2/session/', method: 'GET' }, data);
  const request = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json(
        { data, ...controls },
        { headers: { 'Content-Type': 'application/vnd.tea-taster+json' } },
      ),
    );
  vi.stubGlobal('fetch', request);
  const source = termsSource(await readSession());
  expect(source).toBeDefined();
  render(
    <RegistrationContext.Provider value={source}>
      <RegistrationGate accountPage>Account access</RegistrationGate>
    </RegistrationContext.Provider>,
  );
  expect(screen.getByText('Account access')).toBeTruthy();
  expect(request).toHaveBeenCalledTimes(1);
});
