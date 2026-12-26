import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, CheckboxCell, Dialog, IconButton, InfusionRanges, Text } from '@/design-system';
import { DialogActions, DialogContent, DialogTitle } from '@/design-system/overlays';
import { locale } from '@/shared/i18n/format';
import type { Aroma } from '@/domain/wheel';
import { maxInfusions, type Draft } from '@/domain/tasting';

import styles from '@/features/tasting/components/AssignInfusions/AssignInfusions.module.css';

const rangeSize = 5;

type Props = {
  aromas: Aroma[];
  initial: Draft['picks'];
  onCancel: () => void;
  onConfirm: (picks: Draft['picks']) => void;
};

export default function AssignInfusions({ aromas, initial, onCancel, onConfirm }: Props) {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const [picks, setPicks] = useState(initial);
  const [start, setStart] = useState(0);
  const guidance = useId();
  const cancel = useRef<HTMLButtonElement>(null);
  const bins = useRef(new Map<string, HTMLButtonElement>());
  const numbers = Array.from({ length: rangeSize }, (_, i) => start + i + 1);
  const rows = aromas
    .filter(({ id }) => picks[id])
    .sort((a, b) => a.label(language).localeCompare(b.label(language), locale(language)));
  const incomplete = rows.some(({ id }) => !picks[id].length);
  // On re-enable the draft can also contain previously assigned, hidden aromas.
  const occupied = Array<boolean>(Math.ceil(maxInfusions / rangeSize)).fill(false);
  for (const { id } of rows) {
    for (const n of picks[id]) {
      occupied[Math.floor((n - 1) / rangeSize)] = true;
    }
  }

  function toggle(id: string, n: number) {
    const values = picks[id];
    setPicks({
      ...picks,
      [id]: values.includes(n)
        ? values.filter((v) => v !== n)
        : [...values, n].sort((a, b) => a - b),
    });
  }

  function remove(index: number) {
    const next = { ...picks };
    delete next[rows[index].id];
    const neighbor = rows[index + 1] ?? rows[index - 1];
    const target = neighbor ? bins.current.get(neighbor.id) : cancel.current;
    setPicks(next);
    target?.focus();
  }

  return (
    <Dialog
      open
      onClose={onCancel}
      maxWidth={false}
      slotProps={{ paper: { className: styles.dialog } }}
    >
      <div className={styles.header}>
        <DialogTitle className={styles.title}>{t('ui.assign')}</DialogTitle>
        {!!rows.length && (
          <InfusionRanges
            start={start}
            onChange={setStart}
            occupied={occupied}
            label={t('ui.infusionRanges')}
            occupiedLabel={t('ui.rangeHasPicks')}
          />
        )}
      </div>
      {rows.length ? (
        <DialogContent className={styles.content}>
          <span id={guidance} hidden>
            {t('ui.chooseInfusion')}
          </span>
          <table className={styles.matrix} aria-label={t('ui.assign')}>
            <thead>
              <tr>
                <th scope="col">{t('ui.aroma')}</th>
                {numbers.map((n) => (
                  <th scope="col" key={n}>
                    {n}
                  </th>
                ))}
                <th scope="col" aria-label={t('ui.aromaActions')} />
              </tr>
            </thead>
            <tbody>
              {rows.map((aroma, index) => {
                const { id } = aroma;
                const label = aroma.label(language);

                return (
                  <tr key={id}>
                    <th scope="row" aria-describedby={picks[id].length ? undefined : guidance}>
                      <span className={styles.name}>
                        <span
                          aria-hidden
                          className={styles.swatch}
                          style={{ backgroundColor: aroma.getColor() }}
                        />
                        {label}
                      </span>
                    </th>
                    {numbers.map((n) => (
                      <td key={n}>
                        <CheckboxCell
                          aria-label={label + ' ' + n}
                          checked={picks[id].includes(n)}
                          onChange={() => toggle(id, n)}
                        />
                      </td>
                    ))}
                    <td>
                      <IconButton
                        glyph="Trash2"
                        compact
                        ref={(button) => {
                          if (button) {
                            bins.current.set(id, button);
                          } else {
                            bins.current.delete(id);
                          }
                        }}
                        aria-label={t('ui.removeFromInfusions', { label })}
                        onClick={() => remove(index)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </DialogContent>
      ) : (
        <DialogContent role="status">
          {t(Object.keys(picks).length ? 'ui.removeUnassigned' : 'ui.removeAllAromas')}
        </DialogContent>
      )}
      <DialogActions className={styles.actions} disableSpacing>
        {incomplete && (
          <Text tone="muted" role="status">
            {t('ui.assignEach')}
          </Text>
        )}
        <Button ref={cancel} onClick={onCancel}>
          {t('ui.cancel')}
        </Button>
        <Button variant="primary" disabled={incomplete} onClick={() => onConfirm(picks)}>
          {t('ui.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
