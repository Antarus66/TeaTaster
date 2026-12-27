import type { ReactNode } from 'react';

import { Surface } from '@/design-system';
import { ProfileHeaderScope } from '@/design-system/profile/header';

import Header from '@/features/shell/components/Header';
import { RegistrationGate } from '@/features/account';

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
      <RegistrationGate>{children}</RegistrationGate>
    </>
  );

  return tasting ? (
    <ProfileHeaderScope>
      <Surface variant="paper">{content}</Surface>
    </ProfileHeaderScope>
  ) : (
    content
  );
}
