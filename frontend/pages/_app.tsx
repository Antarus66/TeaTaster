import { Drafts, draftCleanup } from '../components/Drafts';
import '@/design-system/tokens/fonts/fonts.css';
import '@/design-system/tokens/tokens.css';
import '@/styles/globals.css';
import { DocumentTheme } from '@/design-system/theme/DocumentTheme';
import App, { type AppContext, type AppProps } from 'next/app';
import { SessionProvider } from '@/features/account';
import { useEffect } from 'react';
import { restoreLanguage } from '@/shared/i18n';
import Layout from '../components/Layout';

function MyApp({ Component, pageProps, router, styleNonce }: AppProps & { styleNonce?: string }) {
  useEffect(restoreLanguage, []);
  const page = <Component {...pageProps} />;
  return (
    <DocumentTheme nonce={styleNonce}>
      {router.pathname === '/share/[token]' ? (
        page
      ) : (
        <SessionProvider {...draftCleanup}>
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
    </DocumentTheme>
  );
}

// Opt out of automatic static HTML. Each Pages Router document needs a fresh nonce.
MyApp.getInitialProps = (context: AppContext) => App.getInitialProps(context);

export default MyApp;
