import { useRef, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Dialog,
  IconButton,
  Heading,
  FormField,
  Input,
  Select,
  FilterChip,
  ActionRow,
} from '@/design-system';
import type { Kind } from '@/domain/tea';
import type { TimelineData } from '../../types/history.types';
import {
  applyFilters,
  filterOptions,
  criteria,
  keys,
  removeFilter,
  type Filters,
  type Key,
} from '../../models/historyFilters';
import styles from './HistoryFilters.module.css';

export type { Filters } from '../../models/historyFilters';
const phone = '(max-width: 600px)';
const compactKeys: Key[] = ['name', 'producer', 'type', 'rating', 'start', 'end', 'aroma'];
const prompts = { type: 'allTypes', aroma: 'allAromas', rating: 'allRatings' };
function subscribe(notify: () => void) {
  const media = window.matchMedia?.(phone);
  media?.addEventListener('change', notify);
  return () => media?.removeEventListener('change', notify);
}

export default function HistoryFilters({
  query,
  types,
  data,
  onApply,
}: {
  query: Filters;
  types: Kind[];
  data?: TimelineData;
  onApply: (q: Filters) => void;
}) {
  const { t, i18n } = useTranslation();
  const compact = useSyncExternalStore(
    subscribe,
    () => !!window.matchMedia?.(phone).matches,
    () => false,
  );
  const trigger = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<Filters | null>(null);
  const [invalid, setInvalid] = useState(false);
  const options = filterOptions(types, data?.aromas ?? [], i18n.language);
  const label = (k: Key) => t('ui.' + criteria[k]);
  const isChoice = (k: Key) => k === 'aroma' || k === 'type' || k === 'rating';
  const date = (k: Key) => k === 'start' || k === 'end';
  const applied = keys.filter((k) => query[k]);
  function close() {
    setDraft(null);
    setInvalid(false);
    if (!compact || !draft) trigger.current?.focus();
  }
  function commit(next: Filters) {
    close();
    onApply(next);
  }
  function display(k: Key) {
    const v = query[k];
    if (v === undefined) return '';
    if (date(k))
      return new Intl.DateTimeFormat(i18n.language === 'ua' ? 'uk-UA' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(v + 'T12:00'));
    return isChoice(k) ? (options[k].find((o) => o.value === v)?.label ?? v) : v;
  }
  const editor = draft && (
    <form
      className={styles.form}
      aria-label={t('ui.filters')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !compact) close();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        const next = applyFilters(draft);
        if (next) commit(next);
        else {
          setInvalid(true);
          e.currentTarget.querySelector<HTMLInputElement>('[name=end]')?.focus();
        }
      }}
    >
      {compact && (
        <header className={styles.top}>
          <Heading size="sheet">{t('ui.filters')}</Heading>
          <IconButton glyph="X" aria-label={t('ui.closeFilters')} onClick={close} />
        </header>
      )}
      <div className={styles.grid}>
        {(compact ? compactKeys : keys).map((k) => {
          const field = {
            name: k,
            value: draft[k] ?? '',
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
              setDraft({ ...draft, [k]: e.target.value });
              if (date(k)) setInvalid(false);
            },
          };
          return (
            <FormField
              key={k}
              label={label(k)}
              error={invalid && k === 'end' ? t('ui.invalidDates') : undefined}
              className={['name', 'producer', 'aroma'].includes(k) ? styles.wide : undefined}
            >
              {isChoice(k) ? (
                <Select {...field}>
                  <option value="">{t('ui.' + prompts[k])}</option>
                  {options[k].map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input {...field} type={date(k) ? 'date' : 'text'} />
              )}
            </FormField>
          );
        })}
      </div>
      <ActionRow className={styles.buttons}>
        <Button variant="primary" type="submit">
          {t('ui.applyFilter')}
        </Button>
        <Button
          onClick={() => {
            setInvalid(false);
            setDraft({});
          }}
        >
          {t('ui.clearFields')}
        </Button>
      </ActionRow>
    </form>
  );
  return (
    <>
      <div className={'filters ' + styles.bar}>
        <IconButton
          glyph="Funnel"
          aria-label={t('ui.filters')}
          ref={trigger}
          aria-expanded={!!draft}
          onClick={() => (draft ? close() : setDraft({ ...query }))}
        />
        <div className={styles.labels}>
          {applied.map((k) => {
            const criterion = label(k);
            const value = display(k);
            return (
              <FilterChip
                key={k}
                className="pill"
                criterion={criterion}
                value={value}
                removeLabel={t('ui.remove', { label: criterion + ' · ' + value })}
                onRemove={() => commit(removeFilter(query, k))}
              />
            );
          })}
        </div>
        {!!applied.length && (
          <Button variant="quiet" onClick={() => commit({})}>
            {t('ui.clearAll')}
          </Button>
        )}
      </div>
      {compact ? (
        <Dialog
          open={!!draft}
          disableRestoreFocus
          onTransitionExited={() => trigger.current?.focus()}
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
