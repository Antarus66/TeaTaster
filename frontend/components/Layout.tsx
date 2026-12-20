import React from 'react';
import { useRouter } from 'next/router';
import Header from './header/Header';

export interface LayoutProps {
  children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = (props) => (
  <>
    <Header />
    {['/', '/new-degustation', '/collection'].includes(useRouter().pathname) ? (
      props.children
    ) : (
      <div className="legacy">{props.children}</div>
    )}
  </>
);

export default Layout;
