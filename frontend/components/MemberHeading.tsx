import { useTranslation } from 'react-i18next';
export default function MemberHeading({
  resume,
  start,
  ready,
}: {
  resume?: () => void;
  start: () => void;
  ready: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="title">
      <h1>{t('ui.tastings')}</h1>
      <div className="actions">
        {resume && (
          <button className="btn" onClick={resume}>
            {t('ui.resume')}
          </button>
        )}
        <button disabled={!ready} className="btn primary" onClick={start}>
          {t('degustation.start-degustation')}
        </button>
      </div>
    </div>
  );
}
