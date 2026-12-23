import { DialogTitle, DialogContent, DialogActions } from '../design-system/overlays';
import { Button, Input, Dialog } from '../design-system';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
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
      <Button variant="quiet" onClick={() => show(true)}>{t('ui.share')}</Button>
      <Dialog open={open} onClose={() => show(false)}>
        <DialogTitle>{t('ui.linkTitle')}</DialogTitle>
        <DialogContent>
          {t('ui.shareNotice')}
          {url && (
            <div className="fields">
              <label>
                {t('ui.url')}
                <Input readOnly value={url} onFocus={(e) => e.target.select()} />
              </label>
            </div>
          )}
          {message && <p role="status">{message}</p>}
        </DialogContent>
        <DialogActions>
          {url ? (
            <Button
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
            </Button>
          ) : (
            <Button onClick={issue}>{t('ui.getLink')}</Button>
          )}
          <Button onClick={() => show(false)}>{t('ui.close')}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
