import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Checkbox, InfusionSelector } from '@/design-system';
import { maxInfusions, type Draft } from '@/domain/tasting';

import { shortcuts } from '@/features/tasting/models/phone';
import { useDraft } from '@/features/tasting/hooks/Drafts';
import Counter from '@/features/tasting/components/Counter/Counter';

import styles from '@/design-system/styles/phone.module.css';
import trackingStyles from '@/features/tasting/components/Tracking/Tracking.module.css';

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

    if (needsAssignments) {
      onAssign();
    } else {
      void edit((d) => ({ ...d, tracking: !d.tracking }));
    }
  }

  const toggleDetails = () => show(!full);

  const selectNext = () => select(next);

  const changeTracking = () => {
    show(false);
    change();
  };

  return (
    <>
      {compact && (
        <div className={styles.shortcuts}>
          <Button variant="quiet" aria-expanded={full} onClick={toggleDetails}>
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
            onClick={selectNext}
          >
            +
          </Button>
        </div>
      )}
      {(!compact || full) && (
        <>
          <label>
            <Checkbox checked={draft.tracking} onChange={changeTracking} />
            {t('ui.track')}
          </label>
          {draft.tracking && (
            <>
              <span>{t('ui.currentNumber')}</span>
              <div className={`steps ${trackingStyles.steps}`}>
                <Counter value={draft.current} set={select} />
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
