import { useState, useMemo, type ReactNode, useId } from 'react';
import { useTranslation } from 'react-i18next';
import ReviewWheel from './ReviewWheel';
import { Wheel } from '../models/aroma/RawAromaTree';
import { Metrics } from './Metadata';
import { Tea } from './TeaForm';

type Group = Metrics & { number?: number; picks: string[] };
export type Summary = {
  id: number;
  tea: Tea;
  started_at: string;
  rating: number | null;
  tracking: boolean;
};
export type Saved = Summary & {
  groups: Group[];
  notes: string;
  wheel: Wheel;
  saved_at: string;
};
export type Display = Omit<Saved, 'id' | 'saved_at' | 'tea' | 'wheel'> & {
  wheel: Omit<Wheel, 'id'>;
  tea: Pick<Tea, 'name' | 'producer' | 'year' | 'type_name'>;
};

import {
  ActionRow,
  BrewingSummary,
  Button,
  Divider,
  FlavorChip,
  Heading,
  Panel,
  Rating,
  Text,
  WorkspaceLayout,
} from '../design-system';
import { countLabel, tastingDate } from '../i18n/format';
import { projectReview, selectReview } from '../models/review';
import styles from './Review.module.css';

export function Result({
  result,
  actions,
}: {
  result: Display;
  actions?: ReactNode;
}) {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const [number, choose] = useState(0);
  const [expanded, toggle] = useState(false);
  const detailId = useId();
  const model = useMemo(
    () => projectReview(result, language, (key) => t(key)),
    [result, language, t],
  );
  const { active, shown, selected } = selectReview(model, number);
  const { groups, choices, facts, repeats } = model;
  const infusion = (number: number) => t('ui.infusion', { number });
  const chips = (picks: string[]) => (
    <span className={styles.chips}>
      {picks.map((id) => {
        const item = choices.get(id);
        return (
          item && (
            <FlavorChip
              key={id}
              variant="review"
              label={item.label}
              color={item.color}
            />
          )
        );
      })}
    </span>
  );
  const details = (
    <Panel className={styles.left} aria-label={t('ui.details')}>
      <div>
        <Heading level={1} size="review">
          {result.tea.name}
        </Heading>
        {facts && <Text tone="muted">{facts}</Text>}
      </div>
      <Button
        className={styles.toggle}
        aria-expanded={expanded}
        aria-controls={detailId}
        onClick={() => toggle(!expanded)}
      >
        {t('ui.details')} <span aria-hidden>{expanded ? '−' : '+'}</span>
      </Button>
      <div id={detailId} className={styles.detail} data-expanded={expanded}>
        <div>
          <Text tone="caption">{t('ui.started')}</Text>
          <div>
            <time dateTime={result.started_at}>
              {tastingDate(result.started_at, language, true)}
            </time>
          </div>
        </div>
        {!!result.rating && (
          <div>
            <Text tone="caption">{t('ui.rating')}</Text>
            <div>
              <Rating readOnly value={result.rating} label={t('ui.rating')} />
            </div>
          </div>
        )}
        {result.notes && (
          <div>
            <Text tone="caption">{t('ui.notes')}</Text>
            <div className={styles.notes}>{result.notes}</div>
          </div>
        )}
        <Divider />
        <Heading size="brewing">
          {t('ui.brewing')}
          {active ? ' · ' + infusion(active) : ''}
        </Heading>
        {shown.map((g) => (
          <div key={g.number}>
            {!!g.number && !active && <strong>{infusion(g.number)}</strong>}
            <BrewingSummary fields={g.fields} empty={t('ui.noReadings')} />
          </div>
        ))}
        {actions && (
          <>
            <Divider />
            <ActionRow>{actions}</ActionRow>
          </>
        )}
      </div>
    </Panel>
  );
  const cards = (
    <Panel className={styles.right}>
      <div>
        <Heading>
          {t(result.tracking ? 'ui.reviewTitle' : 'ui.selections')}
        </Heading>
        {result.tracking && <Text tone="muted">{t('ui.reviewHint')}</Text>}
      </div>
      {result.tracking ? (
        <div
          role="group"
          aria-label={t('ui.filterInfusions')}
          className={styles.cards}
        >
          <Button
            className={styles.card}
            aria-label={t('ui.allInfusions')}
            aria-pressed={!active}
            onClick={() => choose(0)}
          >
            <span className={styles.title}>
              <strong>{t('ui.allInfusions')}</strong>
              <Text tone="muted">
                {countLabel(groups.length, language, 'infusionCount')}
              </Text>
            </span>
            {chips([...choices.keys()])}
            {repeats.map(({ id, numbers, label }) => (
              <Text key={id} tone="muted">
                {groups.length === 2 && numbers[0] === 1 && numbers[1] === 2
                  ? t('ui.both', { label })
                  : t('ui.repeats', { label, numbers: numbers.join(', ') })}
              </Text>
            ))}
          </Button>
          {groups.map((g) => (
            <Button
              className={styles.card}
              key={g.number}
              aria-label={infusion(g.number)}
              aria-pressed={active === g.number}
              onClick={() => choose(g.number)}
            >
              <span className={styles.title}>
                <strong>{infusion(g.number)}</strong>
                <Text tone="muted">{countLabel(g.picks.length, language)}</Text>
              </span>
              {chips(g.picks)}
              <Text tone="muted">
                {g.fields.map((f) => f.value + ' ' + f.unit).join(' · ') ||
                  t('ui.shortNoReadings')}
              </Text>
            </Button>
          ))}
        </div>
      ) : (
        chips([...choices.keys()])
      )}
    </Panel>
  );
  return (
    <WorkspaceLayout className={styles.review} left={details} right={cards}>
      <ReviewWheel tree={model.tree} selected={selected} />
    </WorkspaceLayout>
  );
}
