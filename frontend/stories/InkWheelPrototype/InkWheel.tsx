import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type MouseEvent,
} from 'react';
import { useTranslation } from 'react-i18next';

import {
  Button,
  Landscape,
  IntensitySlider,
  PaperDialog,
  type LandscapeScene,
} from '@/design-system';
import { strengthLabels } from '@/design-system/labels/intensity';
import { useDraft } from '@/features/tasting';
import type { Draft } from '@/features/tasting/models/draft';
import { toggle, setIntensity } from '@/features/tasting/models/selections';
import { AromaTree, type Aroma } from '@/shared/models/wheel';
import type { Intensity } from '@/shared/types/tasting';

import { Chart } from '@stories/InkWheelPrototype/Chart';
import { Families } from '@stories/InkWheelPrototype/Families';
import { pigment, type Handle } from '@stories/InkWheelPrototype/drawing';
import { spring } from '@stories/review/springMist';

import styles from '@stories/InkWheelPrototype/InkWheel.module.css';

export type Study = 'circle' | 'chart' | 'fan';
type WheelProps = { tree: AromaTree; size: number; study: Study; draft: Draft };

const scenes: Record<Study, LandscapeScene> = { circle: 'plum', chart: 'sail', fan: 'terraces' };

function Choices({
  active,
  small,
  chosen,
  pick,
  strength,
}: Handle & { active: AromaTree; small: boolean }) {
  const { i18n } = useTranslation();
  const leaves = active.leaves();
  const heading = active.label(i18n.language);
  const narrow =
    small &&
    (leaves.length > 9 ||
      leaves.some((leaf) =>
        leaf
          .label(i18n.language)
          .split(' ')
          .some((word) => word.length > 11),
      ));
  const choices = leaves.map((leaf) => {
    const name = leaf.label(i18n.language);
    const choose = () => pick(leaf);
    const hold = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (!active.ring && event.shiftKey && event.key === 'Enter') {
        event.preventDefault();
        strength(leaf);
      }
    };
    return (
      <Button
        key={leaf.id}
        data-leaf={leaf.id}
        data-wide={name.length > 8 && !name.includes(' ')}
        aria-pressed={chosen(leaf)}
        variant="quiet"
        className={styles.note}
        onClick={choose}
        onKeyDown={hold}
      >
        <span style={{ backgroundColor: chosen(leaf) ? pigment(active) : undefined }}>{name}</span>
      </Button>
    );
  });
  return (
    <div className={styles.center} data-many={leaves.length > 10}>
      <h2 data-long={heading.length > 11}>{heading}</h2>
      <div
        key={active.id}
        className={styles.notes}
        data-columns={narrow ? 2 : 3}
        data-scroll={narrow && leaves.length > 6}
      >
        {choices}
      </div>
    </div>
  );
}

export function InkWheel({ tree, size, study, draft }: WheelProps) {
  const { t, i18n } = useTranslation();
  const { edit } = useDraft();
  const families = tree.children.filter((node): node is AromaTree => node instanceof AromaTree);
  const small = size < 640;
  const chart = study === 'chart';
  const [family, choose] = useState<AromaTree | undefined>(
    chart ? undefined : families.find((group) => group.id === 'flowers'),
  );
  const [item, strength] = useState<Aroma>();
  const timer = useRef<number>(undefined);
  const held = useRef(false);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => stop, []);
  const group = draft.tracking ? draft.current : 0;
  const chosen = (leaf: Aroma) =>
    Boolean(group ? draft.picks[leaf.id]?.includes(group) : draft.picks[leaf.id]);
  const pick = (leaf: Aroma) => void edit((current) => toggle(current, leaf.id));
  const actions = { families, active: family, choose, chosen, pick, small, strength };

  function begin(event: PointerEvent<HTMLDivElement>) {
    stop();
    held.current = false;
    const id =
      event.target instanceof Element
        ? event.target.closest('[data-leaf]')?.getAttribute('data-leaf')
        : null;

    if (!id || event.button !== 0) return;

    const leaf = families
      .filter((group) => !group.ring)
      .flatMap((group) => group.leaves())
      .find((candidate) => candidate.id === id);

    if (!leaf) return;

    timer.current = window.setTimeout(() => {
      held.current = true;
      strength(leaf);
    }, 470);
  }

  function suppressHold(event: MouseEvent) {
    if (held.current && event.detail) {
      event.stopPropagation();
      held.current = false;
    }
  }

  const preventMenu = (event: MouseEvent) => event.preventDefault();
  const close = () => strength(undefined);
  const commit = (value?: Intensity) => {
    if (item) void edit((d) => setIntensity(d, item.id, value));

    close();
  };
  const title = t('ui.intensityFor', { aroma: item?.label(i18n.language) });
  const back = () => choose(undefined);
  const detail = chart && small && family;
  const label = draft.tracking ? t('ui.infusion', { number: draft.current }) : t('ui.wheel');

  return (
    <>
      <div
        className={styles.wheel}
        data-study={study}
        data-small={small}
        data-detail={!!detail}
        role="group"
        aria-label={t('ui.wheel')}
        style={{ width: size, height: size }}
        onPointerDown={begin}
        onPointerUp={stop}
        onPointerCancel={stop}
        onPointerLeave={stop}
        onClickCapture={suppressHold}
        onContextMenu={preventMenu}
      >
        <div className={styles.paint}>
          <Landscape scene={scenes[study]} />
        </div>
        {chart && (!small || detail) ? (
          <Chart {...actions} />
        ) : (
          <Families {...actions} fan={study === 'fan'} />
        )}
        {chart ? (
          <div className={styles.title}>
            {detail ? (
              <Button variant="quiet" className={styles.back} onClick={back}>
                {detail.label(i18n.language)}
                <small>‹ {t('ui.allAromas')}</small>
              </Button>
            ) : (
              <>
                <h2>{spring.tea.name}</h2>
                <span>{label}</span>
              </>
            )}
          </div>
        ) : (
          family && <Choices {...actions} active={family} />
        )}
      </div>
      {item && (
        <PaperDialog open title={title} closeLabel={t('ui.close')} onClose={close}>
          <div className={styles.strength}>
            <IntensitySlider
              label={title}
              value={draft.intensities?.[group]?.[item.id]}
              labels={strengthLabels(t)}
              onChange={commit}
              onCancel={close}
            />
          </div>
        </PaperDialog>
      )}
    </>
  );
}
