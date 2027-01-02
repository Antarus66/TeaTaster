import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Checkbox, Divider, InfusionSelector } from '@/design-system';
import { maxInfusions } from '@/shared/constants/tasting';
import type { Draft } from '@/features/tasting/models/draft';

import { shortcuts } from '@/features/tasting/models/phone';
import { useDraft } from '@/features/tasting/hooks/useDraft';
import Counter from '@/features/tasting/components/Counter/Counter';

import styles from '@/design-system/styles/phone.module.css';
import trackingStyles from '@/features/tasting/components/Tracking/Tracking.module.css';

type TrackingProps = {
  phone?: boolean;
  divided?: boolean;
  draft: Draft;
  onAssign: () => void;
  strength?: boolean;
  onStrength?: () => void;
};

type ShortcutProps = {
  current: number;
  expanded: boolean;
  onToggle: () => void;
  select: (number: number) => void;
};

function PhoneShortcuts({ current, expanded, onToggle, select }: ShortcutProps) {
  const { t } = useTranslation();
  const { numbers: choices, next } = shortcuts(current);
  const selectNext = () => select(next);

  return (
    <div className={styles.shortcuts}>
      <Button variant="quiet" aria-expanded={expanded} onClick={onToggle}>
        {t('ui.shortInfusion')}
      </Button>
      <InfusionSelector
        label={t('ui.currentNumber')}
        numbers={choices}
        current={current}
        onChange={select}
      />
      <Button
        aria-label={t('ui.addInfusion')}
        disabled={current >= maxInfusions}
        onClick={selectNext}
      >
        +
      </Button>
    </div>
  );
}

export default function Tracking({
  draft,
  onAssign,
  strength = true,
  onStrength,
  divided = false,
  phone = false,
}: TrackingProps) {
  const { edit } = useDraft();
  const { t } = useTranslation();
  const [full, show] = useState(false);
  const compact = phone && draft.tracking;
  const select = (current: number) => void edit((d) => ({ ...d, current }));

  function changeTracking() {
    show(false);

    const needsAssignments =
      !draft.tracking && Object.values(draft.picks).some((numbers) => numbers.length === 0);

    if (needsAssignments) return onAssign();

    void edit((current) => ({ ...current, tracking: !current.tracking }));
  }

  const toggleDetails = () => show(!full);
  const strengthControl = (
    <label>
      <Checkbox checked={strength} onChange={onStrength} />
      {t('ui.trackStrength')}
    </label>
  );

  return (
    <>
      {compact && !full && strengthControl}
      {compact && (
        <PhoneShortcuts
          current={draft.current}
          expanded={full}
          onToggle={toggleDetails}
          select={select}
        />
      )}
      {(!compact || full) && (
        <>
          {strengthControl}
          <label>
            <Checkbox
              checked={draft.tracking}
              onChange={changeTracking}
              data-infusion-tracking=""
            />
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
      {divided && <Divider className={trackingStyles.divider} />}
    </>
  );
}
