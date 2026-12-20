import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Draft } from '../models/drafts';
import { Aroma } from '../models/aroma/AromaTree';
import { useDraft } from './Drafts';
import Counter from './Counter';

const numbers = Array.from({ length: 20 }, (_, i) => i + 1);

export default function Tracking({ draft, selected }: { draft: Draft; selected: Aroma[] }) {
  const { edit } = useDraft();
  const { t, i18n } = useTranslation();
  const [stage, set] = useState<Draft['picks']>();
  const rows = selected.filter((n) => draft.tracking || !draft.picks[n.id].length);
  function change() {
    if (!draft.tracking && rows.length) set(draft.picks);
    else void edit((d) => ({ ...d, tracking: !d.tracking }));
  }
  return (
    <>
      <label>
        <input type="checkbox" checked={draft.tracking} onChange={change} />
        {t('ui.track')}
      </label>
      {draft.tracking && (
        <>
          <span>{t('ui.currentNumber')}</span>
          <div className="steps">
            <Counter
              value={draft.current}
              set={(current) => void edit((d) => ({ ...d, current }))}
            />
            <button disabled={!selected.length} onClick={() => set(draft.picks)}>
              {t('ui.editInfusions')}
            </button>
          </div>
        </>
      )}
      {stage && (
        <Dialog open onClose={() => set(undefined)} maxWidth="lg">
          <DialogTitle>{t('ui.assign')}</DialogTitle>
          <DialogContent>
            <table className="matrix">
              <thead>
                <tr>
                  <th>{t('ui.aroma')}</th>
                  {numbers.map((n) => (
                    <th key={n}>{n}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((n) => {
                  const label = n.label(i18n.language);
                  const values = stage[n.id];
                  if (!values) return null;
                  return (
                    <tr key={n.id}>
                      <th>
                        {label}
                        <button
                          aria-label={t('ui.remove', { label })}
                          onClick={() => {
                            const copy = { ...stage };
                            delete copy[n.id];
                            set(copy);
                          }}
                        >
                          ×
                        </button>
                      </th>
                      {numbers.map((i) => (
                        <td key={i}>
                          <input
                            type="checkbox"
                            checked={values.includes(i)}
                            aria-label={label + ' ' + i}
                            onChange={() =>
                              set({
                                ...stage,
                                [n.id]: values.includes(i)
                                  ? values.filter((v) => v !== i)
                                  : [...values, i],
                              })
                            }
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DialogContent>
          <DialogActions>
            <button onClick={() => set(undefined)}>{t('ui.cancel')}</button>
            <button
              disabled={Object.values(stage).some((v) => !v.length)}
              onClick={() => {
                void edit((d) =>
                  d.id === draft.id && d.revision === draft.revision
                    ? { ...d, picks: stage, tracking: true }
                    : d,
                );
                set(undefined);
              }}
            >
              {t('ui.confirm')}
            </button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}
