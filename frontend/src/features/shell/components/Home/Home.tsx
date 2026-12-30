import { MemberHeading, Timeline } from '@/features/history';
import { useDraft } from '@/features/tasting';
import { useSession } from '@/features/account';
import { GuestLanding } from '@/features/shell/components/GuestLanding/GuestLanding';
import type { GuestPose } from '@/features/shell/components/GuestLanding/useJourney';

import homeStyles from '@/features/shell/components/Home/Home.module.css';
import listingStyles from '@/design-system/styles/layout/listing.module.css';

export default function Home({ initialPose }: { initialPose?: GuestPose }) {
  const { user, failed, checking } = useSession();
  const { ready, start, resume, draft } = useDraft();

  if (user === undefined || failed || checking) return null;

  const startTasting = () => start();

  if (user) {
    return (
      <main
        className={`paper listing ${listingStyles.paper} ${listingStyles.listing} ${homeStyles.history}`}
      >
        <MemberHeading resume={draft ? resume : undefined} start={startTasting} ready={ready} />
        <Timeline owner={user.id} key={user.id} start={startTasting} />
      </main>
    );
  }

  const resumeTasting = () => resume();

  return (
    <GuestLanding
      initialPose={initialPose}
      ready={ready}
      start={startTasting}
      resume={draft ? resumeTasting : undefined}
    />
  );
}
