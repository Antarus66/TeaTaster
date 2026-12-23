import { Drafts } from '../components/Drafts';
import '../design-system/tokens/fonts/fonts.css';
import '../design-system/tokens/tokens.css';
import '../styles/globals.css';
import { TeaThemeProvider } from '../design-system/theme';
import type { AppProps } from 'next/app';
import { SessionProvider } from '../components/session';
import { useEffect } from 'react';
import { restoreLanguage } from '../i18n/i18n';
import Layout from '../components/Layout';

function MyApp({ Component, pageProps, router }: AppProps) {
  useEffect(restoreLanguage, []);
  const page = <Component {...pageProps} />;
  return (
    <TeaThemeProvider>
      {router.pathname === '/share/[token]' ? (
        page
      ) : (
        <SessionProvider>
          <Drafts>
            <Layout
              tasting={
                router.pathname === '/new-degustation' || router.pathname === '/tastings/[id]'
              }
            >
              {page}
            </Layout>
          </Drafts>
        </SessionProvider>
      )}
    </TeaThemeProvider>
  );
}

export default MyApp;
