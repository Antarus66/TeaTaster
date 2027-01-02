import { AccountPage, useSession } from '@/features/account';
import { CurrentMembership } from '@/features/memberships';
import { useDraft } from '@/features/tasting';

export default function Account() {
  const { draft, resume } = useDraft();
  const { user, failed, checking, refresh } = useSession();
  const membership =
    user && !failed && !checking ? (
      <CurrentMembership value={user.membership} refresh={refresh} />
    ) : undefined;
  return <AccountPage resume={draft ? resume : undefined} membership={membership} />;
}
