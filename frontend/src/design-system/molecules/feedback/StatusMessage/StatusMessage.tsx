import styles from '@/design-system/molecules/feedback/StatusMessage/StatusMessage.module.css';

const messages: Record<number, string> = {
  400: 'Bad Request',
  404: 'This page could not be found',
  405: 'Method Not Allowed',
  500: 'Internal Server Error',
};

export function statusTitle(statusCode: number) {
  return messages[statusCode] ?? 'An unexpected error has occurred';
}

export function StatusMessage({ statusCode }: { statusCode: number }) {
  return (
    <main className={styles.page}>
      <div>
        <h1>{statusCode}</h1>
        <div>
          <h2>{statusTitle(statusCode)}.</h2>
        </div>
      </div>
    </main>
  );
}
