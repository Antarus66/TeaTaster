import { verificationTarget } from '@/shared/http';
import { deleteAccount, exportAccount } from '@/features/account/services/account';
import type { AccountResponse } from '@/features/account/types/account.types';

function providerName(method: string | null) {
  switch (method) {
    case 'github':
      return 'GitHub';
    case 'facebook':
      return 'Facebook';
    case 'google':
      return 'Google';
    case 'password':
      return 'password';
    default:
      return null;
  }
}

async function verify(
  from: AccountResponse,
  purpose: 'export' | 'delete',
  form: HTMLFormElement | null,
) {
  const { href, csrf, next } = await verificationTarget(from, purpose);

  if (from.data.method === 'password') {
    window.location.assign(new URL('/account/sign-in?purpose=' + purpose, window.location.origin));
    return;
  }

  if (!form?.isConnected) throw Error('Account closed');

  const fields = { csrfmiddlewaretoken: csrf, next, purpose };

  for (const [name, value] of Object.entries(fields)) {
    const input = form.elements.namedItem(name);

    if (!(input instanceof HTMLInputElement)) throw Error('Missing verification field');

    input.value = value;
  }

  form.action = href;
  form.requestSubmit();
}

export function accountAccess(from: AccountResponse, form: HTMLFormElement | null) {
  const { data, _links, _actions } = from;
  const { name, email, receipt } = data;
  const details = {
    name,
    email,
    method: providerName(data.method),
    receipt: receipt && { version: receipt.version, date: receipt.accepted_at },
  };

  async function exportData() {
    const file = await exportAccount(from);
    return new Blob([JSON.stringify(file.data)], { type: 'application/json' });
  }

  return {
    details,
    staff: data.protected,
    exportData: _links['export-account'] ? exportData : undefined,
    verifyExport: _actions['verify-export'] ? () => verify(from, 'export', form) : undefined,
    erase: !data.protected && _actions['delete-account'] ? () => deleteAccount(from) : undefined,
    verifyDelete:
      !data.protected && _actions['verify-delete'] ? () => verify(from, 'delete', form) : undefined,
  };
}
