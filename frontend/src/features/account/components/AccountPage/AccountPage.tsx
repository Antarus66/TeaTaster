import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

import { Input } from '@/design-system';
import {
  AccountPanel,
  type AccountState,
} from '@/features/account/components/AccountPanel/AccountPanel';
import { useAccount } from '@/features/account/hooks/useAccount';
import { useSession } from '@/features/account/hooks/useSession';
import { accountAccess } from '@/features/account/services/accountAccess';

export function AccountPage() {
  const router = useRouter();
  const { user, failed, checking, refresh, erased, onAccountErased } = useSession();
  const owner = !checking && !failed && user ? user : undefined;
  const snapshot = useAccount(owner);
  const [form, setForm] = useState<HTMLFormElement | null>(null);
  const guest = user === null && !failed && !checking;

  useEffect(() => {
    if (guest && !erased) void router.replace('/');
  }, [guest, erased, router]);

  let state: AccountState = { kind: 'loading' };

  if (guest && erased) {
    state = { kind: 'deleted' };
  } else if (failed || (snapshot && !snapshot.account)) {
    state = { kind: 'failed', retry: refresh };
  } else if (snapshot?.account) {
    state = { kind: 'ready', access: accountAccess(snapshot.account, form) };
  }

  return (
    <>
      <AccountPanel key={owner?.id} state={state} refresh={refresh} erased={onAccountErased} />
      {state.kind === 'ready' && (
        <form ref={setForm} method="post" hidden>
          <Input type="hidden" name="csrfmiddlewaretoken" />
          <Input type="hidden" name="next" />
          <Input type="hidden" name="purpose" />
        </form>
      )}
    </>
  );
}
