import Head from 'next/head';
import { publicIdentity } from '@/shared/constants';
import { isNoticeRoute } from '@/shared/models/notices';
import { draftCleanup, Drafts } from '@/features/tasting';
import '@/design-system/tokens/fonts/fonts.css';
import '@/design-system/tokens/tokens.css';
import '@/styles/globals.css';
import { DocumentTheme } from '@/design-system/theme/DocumentTheme';
import App, { type AppContext, type AppProps } from 'next/app';
import { SessionProvider, useSession } from '@/features/account';
import { useEffect } from 'react';

import { restoreLanguage } from '@/shared/i18n';
import { Layout } from '@/features/shell';

function DraftScope({ children }: { children: React.ReactNode }) {
  const { user, registrationPending } = useSession();
  const member = registrationPending ? undefined : user;
  const owner = user === undefined ? '' : member?.id || 'guest';
  return <Drafts owner={owner}>{children}</Drafts>;
}

function MyApp({ Component, pageProps, router, styleNonce }: AppProps & { styleNonce?: string }) {
  const noticePage = isNoticeRoute(router.pathname);
  const explicitLanguage = noticePage && router.query.lang !== undefined;
  useEffect(() => {
    if (!explicitLanguage) return restoreLanguage();
  }, [explicitLanguage]);

  const page = <Component {...pageProps} />;

  return (
    <DocumentTheme nonce={styleNonce}>
      <Head>
        <title>{publicIdentity.displayName}</title>
        <meta name="application-name" content={publicIdentity.displayName} />
        <meta property="og:site_name" content={publicIdentity.displayName} />
        {noticePage && <meta name="referrer" content="no-referrer" />}
      </Head>
      {router.pathname === '/share/[token]' || noticePage ? (
        page
      ) : (
        <SessionProvider {...draftCleanup}>
          <DraftScope>
            <Layout
              tasting={
                router.pathname === '/new-degustation' || router.pathname === '/tastings/[id]'
              }
            >
              {page}
            </Layout>
          </DraftScope>
        </SessionProvider>
      )}
    </DocumentTheme>
  );
}

// Opt out of automatic static HTML. Each Pages Router document needs a fresh nonce.
MyApp.getInitialProps = (context: AppContext) => App.getInitialProps(context);

export default MyApp;
