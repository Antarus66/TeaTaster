import { api } from '@/shared/http';

export type Grant = { path: string | null; revision: string; include_notes: boolean };
export type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function manageGrant(id: number) {
  return (method: Method, revision?: string, include?: boolean) =>
    api<Grant>(
      'tastings/' + id + '/share/',
      method === 'PATCH' ? { include_notes: include } : undefined,
      method,
      revision,
    );
}
