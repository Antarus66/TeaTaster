import { useTranslation } from 'react-i18next';

import type { projectReview } from '@/domain/tasting';

import {
  ChipList,
  FlavorChip,
  Landscape,
  ReadingLine,
  ReviewRow,
  ScrollPanel,
  ScrollTray,
} from '@/design-system';
import { intensityLabel } from '@/design-system/labels/intensity';

import styles from '@/design-system/styles/review.module.css';
import phoneStyles from '@/design-system/styles/phone.module.css';

type Props = {
  model: ReturnType<typeof projectReview>;
  phone: boolean;
  tracking: boolean;
  active: number;
  choose: (number: number) => void;
};

function GroupContents({
  group,
  choices,
}: {
  group?: Props['model']['groups'][number];
  choices: Props['model']['choices'];
}) {
  const { t } = useTranslation();

  return (
    <>
      <ChipList inline className={styles.chips}>
        {group?.picks.map((id) => {
          const item = choices.get(id);

          if (!item) return null;

          return (
            <FlavorChip
              key={id}
              variant="review"
              label={item.label}
              color={item.color}
              intensity={intensityLabel(t, group.intensities?.[id])}
            />
          );
        })}
      </ChipList>
      <ReadingLine fields={group?.fields ?? []} />
    </>
  );
}

export function ReviewSelections({ model, phone, tracking, active, choose }: Props) {
  const { t } = useTranslation();
  const { groups, choices } = model;
  const infusion = (number: number) => t('ui.infusion', { number });

  return (
    <ScrollPanel
      title={t('ui.selections')}
      compact={phone}
      hideTitle={phone}
      className={`panel picks ${phoneStyles.picks}`}
    >
      <ScrollTray
        className="tray"
        role="region"
        aria-label={t('ui.selections')}
        tabIndex={0}
        decoration={!phone && <Landscape scene="valley" />}
      >
        {tracking ? (
          <div role="group" aria-label={t('ui.filterInfusions')} className={styles.stack}>
            <ReviewRow
              centered
              label={t('ui.allInfusions')}
              active={!active}
              onSelect={() => choose(0)}
            />
            {groups.map((group) => (
              <ReviewRow
                centered
                key={group.number}
                label={infusion(group.number)}
                active={active === group.number}
                onSelect={() => choose(group.number)}
              >
                <GroupContents group={group} choices={choices} />
              </ReviewRow>
            ))}
          </div>
        ) : (
          <div className={styles.flat}>
            <GroupContents group={groups[0]} choices={choices} />
          </div>
        )}
      </ScrollTray>
    </ScrollPanel>
  );
}
