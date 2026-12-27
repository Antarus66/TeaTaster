import { command, navigate } from '@/shared/http';
import type {
  AccountResponse,
  EraseBody,
  ExportResponse,
} from '@/features/account/types/account.types';

export async function readAccount(owner: string, signal?: AbortSignal): Promise<AccountResponse> {
  const account = await navigate<AccountResponse>('v2_account', { relation: 'account', signal });

  if (account.data.id !== owner) throw Error('Account changed');

  return account;
}

export async function exportAccount(from: AccountResponse): Promise<ExportResponse> {
  const file = await navigate<ExportResponse>('v2_export_account', {
    relation: 'export-account',
    from,
  });

  if (file.data.account.id !== from.data.id) throw Error('Account changed');

  return file;
}

export async function deleteAccount(from: AccountResponse): Promise<void> {
  const action = from._actions['delete-account'];

  if (!action || from.data.protected) throw Error('Confirm your account again');

  const body = { confirmation: action.values.confirmation, confirm: true } satisfies EraseBody;
  await command('v2_delete_account', { relation: 'delete-account', from, body });
}
