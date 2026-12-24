import { useState } from 'react';
import { Button, Checkbox, InfusionSelector } from '@/design-system';
import { shortcuts } from '../../models/phone';
import styles from '@/design-system/styles/phone.module.css';
import { useTranslation } from 'react-i18next';
import { type Draft, maxInfusions } from '@/domain/tasting';
import { useDraft } from '../../hooks/Drafts';
import Counter from '../Counter/Counter';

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
    const needsAssignments =
      !draft.tracking && Object.values(draft.picks).some((numbers) => numbers.length === 0);
    if (needsAssignments) onAssign();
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
            disabled={draft.current >= maxInfusions}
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
