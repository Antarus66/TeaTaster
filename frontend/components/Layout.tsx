import type { ReactNode } from 'react';
import { Surface } from '../design-system';
import Header from './header/Header';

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
  return tasting ? <Surface variant="paper">{content}</Surface> : content;
}
