import { useTranslation } from 'react-i18next';
import styles from '@/design-system/molecules/feedback/StatusMessage/StatusMessage.module.css';

export function statusKey(code: number) {
  return [400, 404, 405, 500].includes(code) ? 'status.' + code : 'status.unknown';
}

export function StatusMessage({ statusCode }: { statusCode: number }) {
  const { t } = useTranslation();
  return (
    <main className={styles.page}>
      <div>
        <h1>{statusCode}</h1>
        <div>
          <h2>{t(statusKey(statusCode))}.</h2>
        </div>
      </div>
    </main>
  );
}
