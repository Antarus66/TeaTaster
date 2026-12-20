import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { api } from './session';

export default function Share({ id }: { id: number }) {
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
      <button onClick={() => show(true)}>Share</button>
      <Dialog open={open} onClose={() => show(false)}>
        <DialogTitle>Permanent public link</DialogTitle>
        <DialogContent>
          Anyone with this link can read the tea details, start time, rating, notes, brewing values,
          infusion assignments and original wheel. Corrections will be visible. The link never
          expires. Moving this tasting to trash suspends access until restoration.
          {url && (
            <div className="fields">
              <label>
                Public URL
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
                  tell('Copied');
                } catch {
                  tell('Select and copy the URL above.');
                }
              }}
            >
              Copy link
            </button>
          ) : (
            <button onClick={issue}>Get permanent link</button>
          )}
          <button onClick={() => show(false)}>Close</button>
        </DialogActions>
      </Dialog>
    </>
  );
}
