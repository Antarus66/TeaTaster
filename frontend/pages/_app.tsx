import { Drafts } from '../components/Drafts';
import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { SessionProvider } from '../components/session';
import { useEffect } from 'react';
import { restoreLanguage } from '../i18n/i18n';
import Layout from '../components/Layout';

function MyApp({ Component, pageProps, router }: AppProps) {
  useEffect(restoreLanguage, []);
  if (router.pathname === '/share/[token]') return <Component {...pageProps} />;
  return (
    <SessionProvider>
      <Drafts>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </Drafts>
    </SessionProvider>
  );
}

export default MyApp;
