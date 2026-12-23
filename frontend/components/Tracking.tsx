import { useState } from 'react';
import { Button, Checkbox, InfusionSelector } from '../design-system';
import { shortcuts } from '../models/phone';
import scroll from '../design-system/Scroll.module.css';
import styles from './Phone.module.css';
import AssignInfusions from './AssignInfusions';
import { useTranslation } from 'react-i18next';
import { Draft } from '../models/drafts';
import { Aroma } from '../models/aroma/AromaTree';
import { useDraft } from './Drafts';
import Counter from './Counter';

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
  const { t } = useTranslation();
  const [session, setSession] = useState<{ draft: Draft; aromas: Aroma[] }>();
  const [full, show] = useState(false);
  const compact = phone && draft.tracking;
  const { numbers: choices, next } = shortcuts(draft.current);
  const select = (current: number) => void edit((d) => ({ ...d, current }));
  const matrix = (
    <Button disabled={!selected.length} onClick={() => setSession({ draft, aromas: selected })}>
      {t('ui.editInfusions')}
    </Button>
  );
  const rows = selected.filter((n) => draft.tracking || !draft.picks[n.id].length);
  function change() {
    if (!draft.tracking && rows.length) setSession({ draft, aromas: rows });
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
      {session && (
        <AssignInfusions
          aromas={session.aromas}
          initial={session.draft.picks}
          onCancel={() => setSession(undefined)}
          onConfirm={(picks) => {
            void edit((d) =>
              d.id === session.draft.id && d.revision === session.draft.revision
                ? { ...d, picks, tracking: true }
                : d,
            );
            setSession(undefined);
          }}
        />
      )}
    </>
  );
}
