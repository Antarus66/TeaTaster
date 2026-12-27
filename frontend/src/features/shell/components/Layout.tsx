import type { ReactNode } from 'react';
import { useRouter } from 'next/router';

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
  const { pathname } = useRouter();
  const content = (
    <>
      <Header />
      <RegistrationGate accountPage={pathname === '/account'}>{children}</RegistrationGate>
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
