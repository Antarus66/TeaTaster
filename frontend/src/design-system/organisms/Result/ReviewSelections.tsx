import { useAppearance } from '@/design-system/profile/styles/appearance';
import { FamilyBrowser } from '@/design-system/organisms/FamilyBrowser/FamilyBrowser';
import {
  ShinoShelf,
  ChipList,
  FlavorChip,
  Landscape,
  ReadingLine,
  ReviewRow,
  ScrollPanel,
  ScrollTray,
} from '@/design-system';
import { useTranslation } from 'react-i18next';

import type { projectReview } from '@/shared/models/tasting';

import { intensityLabel } from '@/design-system/labels/intensity';

import styles from '@/design-system/styles/review.module.css';
import phoneStyles from '@/design-system/styles/phone.module.css';
import workspaceStyles from '@/design-system/styles/layout/workspace.module.css';

type Props = {
  model: ReturnType<typeof projectReview>;
  selected: string[];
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

  const chips = group?.picks.map((id) => {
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
  });

  return (
    <>
      <ChipList inline className={styles.chips}>
        {chips}
      </ChipList>
      <ReadingLine fields={group?.fields ?? []} />
    </>
  );
}

function InfusionFilter({ model, active, choose }: Pick<Props, 'model' | 'active' | 'choose'>) {
  const { t } = useTranslation();
  const { groups, choices } = model;
  const infusion = (number: number) => t('ui.infusion', { number });

  const selectAll = () => choose(0);

  const rows = groups.map((group) => {
    const selectGroup = () => choose(group.number);

    return (
      <ReviewRow
        centered
        key={group.number}
        label={infusion(group.number)}
        active={active === group.number}
        onSelect={selectGroup}
      >
        <GroupContents group={group} choices={choices} />
      </ReviewRow>
    );
  });

  return (
    <div role="group" aria-label={t('ui.filterInfusions')} className={styles.stack}>
      <ReviewRow centered label={t('ui.allInfusions')} active={!active} onSelect={selectAll} />
      {rows}
    </div>
  );
}

export function ReviewSelections({ model, selected, phone, tracking, active, choose }: Props) {
  const { flowing, style } = useAppearance();
  const { t } = useTranslation();
  const { groups, choices } = model;
  return (
    <ScrollPanel
      title={t('ui.selections')}
      compact={phone}
      hideTitle={phone}
      className={`panel picks ${workspaceStyles.panel} ${workspaceStyles.picks} ${phoneStyles.picks}`}
    >
      {(flowing || style === 'citrus') && model.tree && (
        <FamilyBrowser tree={model.tree} selected={selected} />
      )}
      <ShinoShelf />
      <ScrollTray
        className={`tray ${workspaceStyles.tray}`}
        role="region"
        aria-label={t('ui.selections')}
        tabIndex={0}
        decoration={!phone && <Landscape scene="valley" />}
      >
        {tracking ? (
          <InfusionFilter model={model} active={active} choose={choose} />
        ) : (
          <div className={styles.flat}>
            <GroupContents group={groups[0]} choices={choices} />
          </div>
        )}
      </ScrollTray>
    </ScrollPanel>
  );
}
