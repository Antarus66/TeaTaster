import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/router';

import { Input } from '@/design-system';
import {
  AccountPanel,
  type AccountState,
} from '@/features/account/components/AccountPanel/AccountPanel';
import { useAccount } from '@/features/account/hooks/useAccount';
import { useSession } from '@/features/account/hooks/useSession';
import { useTermsReview } from '@/features/account/hooks/contexts/termsReviewContext';
import { accountAccess } from '@/features/account/services/accountAccess';

export function AccountPage({
  resume,
  membership,
}: {
  resume?: () => void;
  membership?: ReactNode;
}) {
  const router = useRouter();
  const review = useTermsReview();
  const { user, failed, checking, refresh, erased, onAccountErased } = useSession();
  const owner = !checking && !failed && user ? user : undefined;
  const snapshot = useAccount(owner);
  const [form, setForm] = useState<HTMLFormElement | null>(null);
  const guest = user === null && !failed && !checking;
  const home = () => void router.push('/');
  const needsReview = review.state === 'required' || review.state === 'unavailable';
  const destination = needsReview ? 'registration.title' : resume ? 'settings.back' : 'ui.home';
  const navigate = needsReview ? review.reopen : (resume ?? home);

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
      <AccountPanel
        key={owner?.id}
        state={state}
        membership={membership}
        refresh={refresh}
        erased={onAccountErased}
        action={owner ? { label: destination, run: navigate } : undefined}
      />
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
