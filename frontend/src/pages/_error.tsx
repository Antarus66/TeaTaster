import { useTranslation } from 'react-i18next';
import Head from 'next/head';
import type { NextPageContext } from 'next';

import {
  StatusMessage,
  statusKey,
} from '@/design-system/molecules/feedback/StatusMessage/StatusMessage';

function ErrorPage({ statusCode }: { statusCode: number }) {
  const { t } = useTranslation();
  return (
    <>
      <Head>
        <title>{statusCode + ': ' + t(statusKey(statusCode))}</title>
      </Head>
      <StatusMessage statusCode={statusCode} />
    </>
  );
}

ErrorPage.getInitialProps = ({ res, err }: NextPageContext) => ({
  statusCode: res?.statusCode ?? err?.statusCode ?? 500,
});

export default ErrorPage;
