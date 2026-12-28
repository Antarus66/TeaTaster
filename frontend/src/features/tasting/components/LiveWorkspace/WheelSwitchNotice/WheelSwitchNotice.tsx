import { useTranslation } from 'react-i18next';

import { Alert, Button, IconButton, Surface } from '@/design-system';
import type { Draft } from '@/features/tasting/models/draft';
import { AromaTree } from '@/shared/models/wheel';

import styles from '@/features/tasting/components/LiveWorkspace/WheelSwitchNotice/WheelSwitchNotice.module.css';

type Removed = { previous: Draft; current: Draft; labels?: Draft['wheel']; undo: () => void };
type Props = { removed?: Removed; dismiss: () => void };

function RemovedAromas({ previous, current, labels = previous.wheel }: Removed) {
  const { t, i18n } = useTranslation();
  const leaves = new AromaTree(labels.root).leaves();
  const missing = leaves.filter(
    ({ id }) => Object.hasOwn(previous.picks, id) && !Object.hasOwn(current.picks, id),
  );
  const rows = missing.map((leaf) => {
    const name = leaf.label(i18n.language);
    const duplicate = leaves.some((other) => other !== leaf && other.label(i18n.language) === name);
    const label = duplicate ? name + ' · ' + leaf.parent.label(i18n.language) : name;
    const infusions = previous.picks[leaf.id].map((number) => t('ui.infusion', { number }));

    return (
      <li key={leaf.id}>
        <strong>{label}</strong>
        {infusions.length > 0 && <span>{infusions.join(' · ')}</span>}
      </li>
    );
  });

  return (
    <div role="status">
      <strong>{t('wheelSwitch.removed', { wheel: current.wheel.edition?.name })}</strong>
      <ul className={styles.missing}>{rows}</ul>
    </div>
  );
}

export function WheelSwitchNotice({ removed, dismiss }: Props) {
  const { t } = useTranslation();

  return (
    <Surface className={styles.notice} data-missing={removed ? '' : undefined}>
      {removed ? <RemovedAromas {...removed} /> : <Alert>{t('wheelSwitch.failed')}</Alert>}
      {removed && (
        <Button data-undo variant="quiet" onClick={removed.undo}>
          {t('wheelSwitch.undo')}
        </Button>
      )}
      <IconButton glyph="X" aria-label={t('ui.close')} onClick={dismiss} />
    </Surface>
  );
}
