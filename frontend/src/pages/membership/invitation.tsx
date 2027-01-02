import { InvitationPage } from '@/features/memberships';
import { useAccount, useSession } from '@/features/account';

export default function Invitation() {
  const { user, failed, login, refresh } = useSession();
  const account = useAccount(user || undefined);
  const name = user?.name || account?.account?.data.email || (user ? user.id : undefined);

  return (
    <InvitationPage
      user={user}
      accountName={name}
      sessionFailed={failed}
      login={login}
      refresh={refresh}
    />
  );
}
