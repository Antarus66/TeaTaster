import { useRef, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import { ActionRow, Button, Dialog, FilterChip, Heading, IconButton } from '@/design-system';
import type { Kind } from '@/shared/types/tea';

import { FilterFields } from '@/features/history/components/HistoryFilters/FilterFields';
import type { TimelineData } from '@/features/history/types/history.types';
import {
  applyFilters,
  criteria,
  filterOptions,
  filterValue,
  isDate,
  keys,
  removeFilter,
  type Filters,
  type Key,
} from '@/features/history/models/historyFilters';

import styles from '@/features/history/components/HistoryFilters/HistoryFilters.module.css';
import listingStyles from '@/design-system/styles/layout/listing.module.css';

export type { Filters } from '@/features/history/models/historyFilters';

const phone = '(max-width: 600px)';
const matchesPhone = () => !!window.matchMedia?.(phone).matches;
function subscribe(notify: () => void) {
  const media = window.matchMedia?.(phone);
  media?.addEventListener('change', notify);
  return () => media?.removeEventListener('change', notify);
}

type HistoryFiltersProps = {
  query: Filters;
  types: Kind[];
  data?: TimelineData;
  onApply: (query: Filters) => void;
};

type AppliedFiltersProps = {
  query: Filters;
  options: ReturnType<typeof filterOptions>;
  commit: (next: Filters) => void;
};

function AppliedFilters({ query, options, commit }: AppliedFiltersProps) {
  const { t, i18n } = useTranslation();
  const label = (k: Key) => t('ui.' + criteria[k]);
  const applied = keys.filter((k) => query[k]);

  const chips = applied.map((k) => {
    const criterion = label(k);
    const value = filterValue(k, query[k] ?? '', options, i18n.language);

    const removeCriterion = () => commit(removeFilter(query, k));

    return (
      <FilterChip
        key={k}
        className="pill"
        criterion={criterion}
        value={value}
        removeLabel={t('ui.remove', { label: criterion + ' · ' + value })}
        onRemove={removeCriterion}
      />
    );
  });

  const clearFilters = () => commit({});

  return (
    <>
      <div className={styles.labels}>{chips}</div>
      {!!applied.length && (
        <Button variant="quiet" onClick={clearFilters}>
          {t('ui.clearAll')}
        </Button>
      )}
    </>
  );
}

export default function HistoryFilters({ query, types, data, onApply }: HistoryFiltersProps) {
  const { t, i18n } = useTranslation();
  const compact = useSyncExternalStore(subscribe, matchesPhone, () => false);
  const trigger = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<Filters | null>(null);
  const [invalid, setInvalid] = useState(false);
  const options = filterOptions(types, data?.aromas ?? [], i18n.language);

  function close() {
    setDraft(null);
    setInvalid(false);

    if (!compact || !draft) trigger.current?.focus();
  }

  function commit(next: Filters) {
    close();
    onApply(next);
  }

  const cancelOnEscape = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Escape' && !compact) close();
  };

  const submitFilters = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!draft) return;

    const next = applyFilters(draft);

    if (next) return commit(next);

    setInvalid(true);
    e.currentTarget.querySelector<HTMLInputElement>('[name=end]')?.focus();
  };

  const changeField = (key: Key, value: string) => {
    setDraft({ ...draft, [key]: value });

    if (isDate(key)) setInvalid(false);
  };

  const resetDraft = () => {
    setInvalid(false);
    setDraft({});
  };

  const editor = draft && (
    <form
      className={styles.form}
      aria-label={t('ui.filters')}
      onKeyDown={cancelOnEscape}
      onSubmit={submitFilters}
    >
      {compact && (
        <header className={styles.top}>
          <Heading size="sheet">{t('ui.filters')}</Heading>
          <IconButton glyph="X" aria-label={t('ui.closeFilters')} onClick={close} />
        </header>
      )}
      <FilterFields
        draft={draft}
        compact={compact}
        invalid={invalid}
        options={options}
        onChange={changeField}
      />
      <ActionRow className={styles.buttons}>
        <Button variant="primary" type="submit">
          {t('ui.applyFilter')}
        </Button>
        <Button onClick={resetDraft}>{t('ui.clearFields')}</Button>
      </ActionRow>
    </form>
  );

  const toggleFilters = () => (draft ? close() : setDraft({ ...query }));

  const focusTrigger = () => trigger.current?.focus();

  return (
    <>
      <div className={`filters ${listingStyles.filters} ${styles.bar}`}>
        <IconButton
          glyph="Funnel"
          aria-label={t('ui.filters')}
          ref={trigger}
          aria-expanded={!!draft}
          onClick={toggleFilters}
        />
        <AppliedFilters query={query} options={options} commit={commit} />
      </div>
      {compact ? (
        <Dialog
          open={!!draft}
          disableRestoreFocus
          onTransitionExited={focusTrigger}
          onClose={close}
          aria-label={t('ui.filters')}
          maxWidth={false}
          slotProps={{
            container: { className: styles.bottom },
            paper: { className: styles.sheet },
          }}
        >
          {editor}
        </Dialog>
      ) : (
        editor
      )}
    </>
  );
}
