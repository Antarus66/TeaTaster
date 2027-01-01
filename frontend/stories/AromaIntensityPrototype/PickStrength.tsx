// Disposable study using the existing wheel and slider with in-memory picks.
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ChipList,
  FlavorChip,
  Heading,
  InfusionGroup,
  ScrollTray,
  type Intensity,
} from '@/design-system';
import { intensityLabel } from '@/design-system/labels/intensity';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { useSquare } from '@/shared/hooks/useSquare';
import { AromaTree, layout, type Aroma } from '@/shared/models/wheel';
import { liveDraft } from '@stories/tasting/LiveFixture';

import styles from '@stories/AromaIntensityPrototype/pickStrength.module.css';
import { StrengthPopup } from '@stories/AromaIntensityPrototype/StrengthPopup';

const tree = new AromaTree(liveDraft.wheel.root);
const { outer } = layout(tree);

export function PickStrength() {
  const { t, i18n } = useTranslation();
  const [picks, setPicks] = useState<Record<string, Intensity | undefined>>({
    jasmine: 3,
    'light-honey': undefined,
  });
  const [active, setActive] = useState<{ aroma: Aroma; opener: SVGElement }>();
  const { ref, size } = useSquare();
  const group = t('ui.infusion', { number: 2 });

  function remove(id: string) {
    setPicks((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  function pick(aroma: Aroma) {
    const opener = ref.current?.querySelector<SVGElement>(
      '[data-ring="outer"][data-id="' + CSS.escape(aroma.id) + '"]',
    );

    if (!opener || !outer.includes(aroma)) {
      if (Object.hasOwn(picks, aroma.id)) {
        remove(aroma.id);
      } else {
        setPicks((current) => ({ ...current, [aroma.id]: undefined }));
      }

      return;
    }

    setPicks((current) =>
      Object.hasOwn(current, aroma.id) ? current : { ...current, [aroma.id]: undefined },
    );
    setActive({ aroma, opener });
  }

  const close = useCallback(
    (restoreFocus: boolean) => {
      setActive(undefined);

      if (restoreFocus) active?.opener.focus({ preventScroll: true });
    },
    [active],
  );

  const chips = tree
    .leaves()
    .filter(({ id }) => Object.hasOwn(picks, id))
    .map((aroma) => {
      const label = aroma.label(i18n.language);
      return (
        <FlavorChip
          key={aroma.id}
          variant="live"
          id={aroma.id}
          label={label}
          color={aroma.getColor()}
          intensity={intensityLabel(t, picks[aroma.id])}
          removeLabel={t('ui.remove', { label })}
          onRemove={remove}
        />
      );
    });

  return (
    <main className={styles.workspace}>
      <div className={styles.wheel} ref={ref}>
        {size > 0 && (
          <AromaCircle width={size} aromaTree={tree} selected={Object.keys(picks)} onPick={pick} />
        )}
      </div>
      <ScrollTray role="region" aria-label={t('ui.selections')}>
        <Heading size="panel">{t('ui.selections')}</Heading>
        <InfusionGroup variant="ruled" current heading={group + ' · ' + t('ui.current')}>
          <ChipList>{chips}</ChipList>
        </InfusionGroup>
      </ScrollTray>
      {active && (
        <StrengthPopup
          key={active.aroma.id}
          active={active}
          picks={picks}
          close={close}
          update={setPicks}
        />
      )}
    </main>
  );
}
