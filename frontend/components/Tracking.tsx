import { useState } from 'react';
import { Button, Checkbox, InfusionSelector } from '@/design-system';
import { shortcuts } from '../models/phone';
import styles from '@/design-system/styles/phone.module.css';
import AssignInfusions from './AssignInfusions';
import { useTranslation } from 'react-i18next';
import { Draft } from '@/domain/tasting';
import { withPicks } from '../models/drafts';
import { Aroma } from '@/domain/wheel';
import { useDraft } from './Drafts';
import Counter from './Counter';

export default function Tracking({
  draft,
  onAssign,
  phone = false,
}: {
  phone?: boolean;
  draft: Draft;
  onAssign: () => void;
}) {
  const { edit } = useDraft();
  const { t } = useTranslation();
  const [full, show] = useState(false);
  const compact = phone && draft.tracking;
  const { numbers: choices, next } = shortcuts(draft.current);
  const select = (current: number) => void edit((d) => ({ ...d, current }));
  function change() {
    if (!draft.tracking && Object.values(draft.picks).some((numbers) => !numbers.length))
      onAssign();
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
              <div className="steps">
                <Counter value={draft.current} set={select} />
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}

// Keep the staged draft mounted when the controls move between panels.
export function AssignmentDialog({
  draft,
  selected,
  onClose,
}: {
  draft: Draft;
  selected: Aroma[];
  onClose: () => void;
}) {
  const { edit } = useDraft();
  return (
    <AssignInfusions
      aromas={selected.filter((node) => draft.picks[node.id]?.length === 0)}
      initial={draft.picks}
      onCancel={onClose}
      onConfirm={(picks) => {
        void edit((d) =>
          !d.pending && d.id === draft.id && d.revision === draft.revision
            ? { ...withPicks(d, picks), tracking: true }
            : d,
        );
        onClose();
      }}
    />
  );
}
