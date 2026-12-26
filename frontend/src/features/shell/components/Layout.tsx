import type { ReactNode } from 'react';

import { Surface } from '@/design-system';
import { ProfileHeaderScope } from '@/design-system/profile/header';

import Header from '@/features/shell/components/Header';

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

  return tasting ? (
    <ProfileHeaderScope>
      <Surface variant="paper">{content}</Surface>
    </ProfileHeaderScope>
  ) : (
    content
  );
}
