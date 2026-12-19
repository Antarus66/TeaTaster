import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { SessionProvider } from 'next-auth/react';
import '../i18n/i18n';
import { DevSupport } from '@react-buddy/ide-toolbox-next';
import Layout from '../components/Layout';
import { ComponentPreviews, useInitial } from '../dev';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <SessionProvider session={ pageProps.session }>
      <Layout>
        <DevSupport ComponentPreviews={ ComponentPreviews }
                    useInitialHook={ useInitial }
        >
          <Component { ...pageProps } />
        </DevSupport>
      </Layout>
    </SessionProvider>
  );
}

export default MyApp;
