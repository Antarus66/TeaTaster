import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { SessionProvider } from '../components/session';
import '../i18n/i18n';
import Layout from '../components/Layout';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <SessionProvider>
      <Layout>
          <Component { ...pageProps } />
      </Layout>
    </SessionProvider>
  );
}

export default MyApp;
