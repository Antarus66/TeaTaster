import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Dialog, InfusionColumnCheckbox, InfusionRanges, Text } from '@/design-system';
import { DialogActions, DialogContent, DialogTitle } from '@/design-system/overlays';
import type { Aroma } from '@/shared/models/wheel';
import type { Draft } from '@/features/tasting/models/draft';

import {
  assignmentSummary,
  setInfusion,
} from '@/features/tasting/components/AssignInfusions/assignmentMatrix';
import { AssignmentRow } from '@/features/tasting/components/AssignInfusions/AssignmentRow';
import styles from '@/features/tasting/components/AssignInfusions/AssignInfusions.module.css';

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
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  const { rows, numbers, columns, occupied, incomplete } = assignmentSummary(
    aromas,
    picks,
    language,
    start,
  );

  function toggle(id: string, n: number) {
    setPicks(setInfusion(picks, [id], n, !picks[id].includes(n)));
  }

  function selectColumn(number: number, checked: boolean) {
    const editableIds = rows.map(({ id }) => id);
    setPicks(setInfusion(picks, editableIds, number, checked));
  }

  function remove(index: number) {
    const next = { ...picks };
    delete next[rows[index].id];
    const neighbor = rows[index + 1] ?? rows[index - 1];
    const target = neighbor ? removeButtons.current.get(neighbor.id) : cancel.current;
    setPicks(next);
    target?.focus();
  }

  const headings = columns.map(({ number, selected, state }) => {
    const label = t(state === 'all' ? 'ui.clearInfusionColumn' : 'ui.selectInfusionColumn', {
      number,
      selected,
      total: rows.length,
    });

    return (
      <th scope="col" key={number}>
        <InfusionColumnCheckbox
          number={number}
          state={state}
          label={label}
          onChange={selectColumn}
        />
      </th>
    );
  });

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
      {!!rows.length && (
        <Text tone="muted" className={styles.instruction}>
          {t('ui.assignColumnHint')}
        </Text>
      )}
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
