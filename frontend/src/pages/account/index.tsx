import { AccountPage } from '@/features/account';
import { useDraft } from '@/features/tasting';

export default function Account() {
  const { draft, resume } = useDraft();
  return <AccountPage resume={draft ? resume : undefined} />;
}
