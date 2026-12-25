import Head from 'next/head';
import type { NextPageContext } from 'next';

import {
  StatusMessage,
  statusTitle,
} from '@/design-system/molecules/feedback/StatusMessage/StatusMessage';

function ErrorPage({ statusCode }: { statusCode: number }) {
  return (
    <>
      <Head>
        <title>{statusCode + ': ' + statusTitle(statusCode)}</title>
      </Head>
      <StatusMessage statusCode={statusCode} />
    </>
  );
}

ErrorPage.getInitialProps = ({ res, err }: NextPageContext) => ({
  statusCode: res?.statusCode ?? err?.statusCode ?? 500,
});

export default ErrorPage;
