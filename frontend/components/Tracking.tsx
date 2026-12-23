import { useState } from 'react';
import { Button, Checkbox, Dialog, InfusionSelector } from '../design-system';
import { shortcuts } from '../models/phone';
import scroll from '../design-system/Scroll.module.css';
import styles from './Phone.module.css';
import { DialogTitle, DialogContent, DialogActions } from '../design-system/overlays';
import { useTranslation } from 'react-i18next';
import { Draft } from '../models/drafts';
import { Aroma } from '../models/aroma/AromaTree';
import { useDraft } from './Drafts';
import Counter from './Counter';

const numbers = Array.from({ length: 20 }, (_, i) => i + 1);

export default function Tracking({
  draft,
  selected,
  phone = false,
}: {
  phone?: boolean;
  draft: Draft;
  selected: Aroma[];
}) {
  const { edit } = useDraft();
  const { t, i18n } = useTranslation();
  const [stage, set] = useState<Draft['picks']>();
  const [full, show] = useState(false);
  const compact = phone && draft.tracking;
  const { numbers: choices, next } = shortcuts(draft.current);
  const select = (current: number) => void edit((d) => ({ ...d, current }));
  const matrix = (
    <Button disabled={!selected.length} onClick={() => set(draft.picks)}>
      {t('ui.editInfusions')}
    </Button>
  );
  const rows = selected.filter((n) => draft.tracking || !draft.picks[n.id].length);
  function change() {
    if (!draft.tracking && rows.length) set(draft.picks);
    else void edit((d) => ({ ...d, tracking: !d.tracking }));
  }
  return (
    <>
      {compact && (
        <div className={styles.shortcuts}>
          <Button variant="quiet" aria-expanded={full} onClick={() => show(!full)}>
            {t('ui.shortInfusion')}
          </Button>
          <InfusionSelector
            label={t('ui.currentNumber')}
            numbers={choices}
            current={draft.current}
            onChange={select}
          />
          <Button
            aria-label={t('ui.addInfusion')}
            disabled={draft.current >= 20}
            onClick={() => select(next)}
          >
            +
          </Button>
          {matrix}
        </div>
      )}
      {(!compact || full) && (
        <>
          <label>
            <Checkbox
              checked={draft.tracking}
              onChange={() => {
                show(false);
                change();
              }}
            />
            {t('ui.track')}
          </label>
          {draft.tracking && (
            <>
              <span>{t('ui.currentNumber')}</span>
              <div className={`steps ${scroll.steps}`}>
                <Counter value={draft.current} set={select} />
                {!compact && matrix}
              </div>
            </>
          )}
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
                        <Button
                          aria-label={t('ui.remove', { label })}
                          onClick={() => {
                            const copy = { ...stage };
                            delete copy[n.id];
                            set(copy);
                          }}
                        >
                          ×
                        </Button>
                      </th>
                      {numbers.map((i) => (
                        <td key={i}>
                          <Checkbox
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
            <Button onClick={() => set(undefined)}>{t('ui.cancel')}</Button>
            <Button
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
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}
