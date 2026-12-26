import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Dialog, InfusionRanges, Text } from '@/design-system';
import { DialogActions, DialogContent, DialogTitle } from '@/design-system/overlays';
import { locale } from '@/shared/i18n/format';
import type { Aroma } from '@/shared/models/wheel';
import { maxInfusions } from '@/shared/constants/tasting';
import type { Draft } from '@/features/tasting/models/draft';

import { AssignmentRow } from '@/features/tasting/components/AssignInfusions/AssignmentRow';
import styles from '@/features/tasting/components/AssignInfusions/AssignInfusions.module.css';

const rangeSize = 5;

type Props = {
  aromas: Aroma[];
  initial: Draft['picks'];
  onCancel: () => void;
  onConfirm: (picks: Draft['picks']) => void;
};

function assignmentSummary(aromas: Aroma[], picks: Draft['picks'], language: string) {
  const rows = aromas
    .filter(({ id }) => picks[id])
    .sort(
      (a, b) =>
        a.label(language).localeCompare(b.label(language), locale(language)) ||
        a.id.localeCompare(b.id),
    );
  const incomplete = rows.some(({ id }) => !picks[id].length);
  // On re-enable the draft can also contain previously assigned, hidden aromas.
  const occupied = Array<boolean>(Math.ceil(maxInfusions / rangeSize)).fill(false);

  for (const { id } of rows) {
    for (const n of picks[id]) {
      occupied[Math.floor((n - 1) / rangeSize)] = true;
    }
  }

  return { rows, occupied, incomplete };
}

export default function AssignInfusions({ aromas, initial, onCancel, onConfirm }: Props) {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const [picks, setPicks] = useState(initial);
  const [start, setStart] = useState(0);
  const guidance = useId();
  const cancel = useRef<HTMLButtonElement>(null);
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  const numbers = Array.from({ length: rangeSize }, (_, i) => start + i + 1);
  const { rows, occupied, incomplete } = assignmentSummary(aromas, picks, language);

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
    const target = neighbor ? removeButtons.current.get(neighbor.id) : cancel.current;
    setPicks(next);
    target?.focus();
  }

  const headings = numbers.map((n) => (
    <th scope="col" key={n}>
      {n}
    </th>
  ));

  const assignments = rows.map((aroma, index) => {
    const { id } = aroma;
    const registerButton = (button: HTMLButtonElement | null) => {
      if (button) {
        removeButtons.current.set(id, button);
      } else {
        removeButtons.current.delete(id);
      }
    };

    const removeAroma = () => remove(index);

    return (
      <AssignmentRow
        key={id}
        aroma={aroma}
        numbers={numbers}
        assigned={picks[id]}
        guidance={guidance}
        toggle={toggle}
        registerButton={registerButton}
        onRemove={removeAroma}
      />
    );
  });

  const confirmPicks = () => onConfirm(picks);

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
                <th scope="col">{t('ui.wheelChoice')}</th>
                {headings}
                <th scope="col" aria-label={t('ui.aromaActions')} />
              </tr>
            </thead>
            <tbody>{assignments}</tbody>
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
        <Button variant="primary" disabled={incomplete} onClick={confirmPicks}>
          {t('ui.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
