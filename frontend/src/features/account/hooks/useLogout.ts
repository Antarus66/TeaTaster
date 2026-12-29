import { useRouter } from 'next/router';
import {
  useSessionExit,
  type LogoutCleanup,
} from '@/features/account/hooks/session/useSessionExit';

export type { LogoutCleanup } from '@/features/account/hooks/session/useSessionExit';
export function useLogout<Item>(
  state: Parameters<typeof useSessionExit>[0],
  cleanup: LogoutCleanup<Item>,
) {
  const router = useRouter();
  return useSessionExit(state, cleanup, () => router.replace('/'));
}
