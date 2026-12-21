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
  ReviewRow,
  ReadingLine,
  Button,
  Divider,
  FlavorChip,
  Heading,
  Panel,
  Rating,
  Text,
  WorkspaceLayout,
} from '../design-system';
import { tastingDate } from '../i18n/format';
import { projectReview, selectReview } from '../models/review';
import styles from './Review.module.css';

export function Result({ result, actions }: { result: Display; actions?: ReactNode }) {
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
  const { active, selected } = selectReview(model, number);
  const { groups, choices, facts } = model;
  const infusion = (number: number) => t('ui.infusion', { number });
  const chips = (picks: string[]) => (
    <span className={styles.chips}>
      {picks.map((id) => {
        const item = choices.get(id);
        return (
          item && <FlavorChip key={id} variant="review" label={item.label} color={item.color} />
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
        <Heading>{t(result.tracking ? 'ui.reviewTitle' : 'ui.selections')}</Heading>
      </div>
      {result.tracking ? (
        <div role="group" aria-label={t('ui.filterInfusions')} className={styles.cards}>
          <ReviewRow label={t('ui.allInfusions')} active={!active} onSelect={() => choose(0)} />
          {groups.map(
            ({ number, picks, fields }) =>
              number !== undefined && (
                <ReviewRow
                  key={number}
                  label={infusion(number)}
                  active={active === number}
                  onSelect={() => choose(number)}
                >
                  {chips(picks)}
                  <ReadingLine fields={fields} />
                </ReviewRow>
              ),
          )}
        </div>
      ) : (
        <>
          {chips([...choices.keys()])}
          <ReadingLine fields={groups[0]?.fields ?? []} />
        </>
      )}
    </Panel>
  );
  return (
    <WorkspaceLayout className={styles.review} left={details} right={cards}>
      <ReviewWheel tree={model.tree} selected={selected} />
    </WorkspaceLayout>
  );
}
