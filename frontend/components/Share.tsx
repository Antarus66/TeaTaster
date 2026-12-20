import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { api } from './session';

export default function Share({ id }: { id: number }) {
  const { t } = useTranslation();
  const [open, show] = useState(false);
  const [url, set] = useState('');
  const [message, tell] = useState('');
  async function issue() {
    try {
      const data = await api<{ path: string }>('tastings/' + id + '/share/', {});
      set(location.origin + data.path);
    } catch (e) {
      tell((e as Error).message);
    }
  }
  return (
    <>
      <button onClick={() => show(true)}>{t('ui.share')}</button>
      <Dialog open={open} onClose={() => show(false)}>
        <DialogTitle>{t('ui.linkTitle')}</DialogTitle>
        <DialogContent>
          {t('ui.shareNotice')}
          {url && (
            <div className="fields">
              <label>
                {t('ui.url')}
                <input readOnly value={url} onFocus={(e) => e.target.select()} />
              </label>
            </div>
          )}
          {message && <p role="status">{message}</p>}
        </DialogContent>
        <DialogActions>
          {url ? (
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  tell(t('ui.copied'));
                } catch {
                  tell(t('ui.manualCopy'));
                }
              }}
            >
              {t('ui.copy')}
            </button>
          ) : (
            <button onClick={issue}>{t('ui.getLink')}</button>
          )}
          <button onClick={() => show(false)}>{t('ui.close')}</button>
        </DialogActions>
      </Dialog>
    </>
  );
}
