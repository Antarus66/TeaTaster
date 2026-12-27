import { useState, type ReactNode } from 'react';

import { FEATURE_FLAGS, useFeatureFlag, useSession } from '@/features/account';
import { Surface } from '@/design-system';
import { ProfileHeaderScope } from '@/design-system/profile/header';

import Header from '@/features/shell/components/Header';

function TastingShell({ children }: { children: ReactNode }) {
  const { user, failed } = useSession();
  const stylesEnabled = useFeatureFlag(FEATURE_FLAGS.TASTING_STYLES);
  // Reset the style on account changes without sharing an account identifier or remounting the form.
  const [owner, setOwner] = useState({ id: user?.id, generation: 0 });

  if (owner.id !== user?.id) setOwner({ id: user?.id, generation: owner.generation + 1 });

  const granted = !failed && user?.premium_styles === true;
  const access = stylesEnabled ? { granted, generation: owner.generation } : undefined;
  return (
    <ProfileHeaderScope access={access}>
      <Surface variant="paper">{children}</Surface>
    </ProfileHeaderScope>
  );
}

export default function Layout({
  children,
  tasting = false,
}: {
  children?: ReactNode;
  tasting?: boolean;
}) {
  const content = (
    <>
      <Header />
      {children}
    </>
  );

  return tasting ? <TastingShell>{content}</TastingShell> : content;
}
