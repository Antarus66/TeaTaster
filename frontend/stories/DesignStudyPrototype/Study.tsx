import { publicIdentity } from '@/shared/constants';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Heading, LanguagePicker, Surface, TabPanel, Tabs } from '@/design-system';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { useSquare } from '@/shared/hooks';
import { options, type Language } from '@/shared/i18n/format';
import { Seal } from '@stories/DesignStudyPrototype/Artwork';
import {
  Brewing,
  Flavors,
  Identity,
  Infusions,
  Notes,
  Save,
  Stars,
  type Props,
} from '@stories/DesignStudyPrototype/Controls';
import { type Direction, tree, useExample, type View } from '@stories/DesignStudyPrototype/fixture';
import { Specimens } from '@stories/DesignStudyPrototype/Specimens';
import s from '@stories/DesignStudyPrototype/Study.module.css';
import layout from '@stories/DesignStudyPrototype/workspace.module.css';

function Wheel({ example }: Props) {
  const { ref, size } = useSquare();
  const { index, current, pick, addStrength } = example;

  return (
    <div ref={ref} className={layout.wheel}>
      {size > 0 && (
        <AromaCircle
          key={index}
          width={size}
          aromaTree={tree}
          selected={current.picks}
          onPick={pick}
          intensity={{ values: current.strengths, change: addStrength }}
        />
      )}
    </div>
  );
}

function Workspace({ example }: Props) {
  const { direction, t } = example;
  const [detail, showDetails] = useState(false);
  const toggle = () => showDetails(!detail);

  return (
    <main className={layout.workspace} data-details={detail}>
      <Wheel example={example} />
      <div className={layout.sheet}>
        <div className={layout.start}>
          <div className={layout.title}>
            <Identity example={example} />
          </div>
          <div className={layout.selector}>
            <Infusions example={example} />
          </div>
          <div className={layout.brew}>
            <Brewing example={example} />
          </div>
        </div>
        <div className={layout.finish}>
          <div className={layout.picks} key={example.index}>
            {direction === 'B' && (
              <Heading size="card" className={s.subhead}>
                {t('ui.selections')}
              </Heading>
            )}
            <Flavors example={example} />
          </div>
          <div className={layout.notes}>
            <Notes example={example} />
          </div>
          <div className={layout.rating}>
            <Stars example={example} />
          </div>
          <div className={layout.actions}>
            <Button
              className={s.secondary}
              onClick={toggle}
              aria-expanded={detail}
              data-details-toggle=""
            >
              {detail ? t('ui.wheel') : t('ui.shortDetails')}
            </Button>
            <Save example={example} />
          </div>
        </div>
      </div>
    </main>
  );
}

type StudyProps = { direction: Direction; view: View };

export function Study({ direction, view: initial }: StudyProps) {
  const [view, setView] = useState(initial);
  const [version, setVersion] = useState(0);
  const reset = () => setVersion(version + 1);
  return (
    <Session key={version} direction={direction} view={view} setView={setView} reset={reset} />
  );
}

function Session({
  direction,
  view,
  setView,
  reset,
}: StudyProps & { setView: (view: View) => void; reset: () => void }) {
  const { i18n } = useTranslation();
  const example = useExample(direction);
  const { t, words, lang } = example;
  const id = useId();
  const changeLanguage = (key: Language) => {
    void i18n.changeLanguage(key);
  };
  const items = [
    { value: 'tasting', label: words.tasting },
    { value: 'system', label: words.system },
  ] as const;

  return (
    <Surface variant="paper" data-study={direction} className={s.theme}>
      <header className={s.header}>
        <div className={s.brand}>
          <Seal />
          <Heading size="brand">{publicIdentity.displayName}</Heading>
        </div>
        <Tabs<View>
          id={id}
          placement="panel"
          label={t('profile.view')}
          items={items}
          value={view}
          onChange={setView}
          className={s.nav}
        />
        <div className={s.tools}>
          <Button variant="icon" aria-label={words.reset} title={words.reset} onClick={reset}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 4v6h6M3.3 10a9 9 0 1 1 1 7" />
            </svg>
          </Button>
          <LanguagePicker
            label={t('navbar.change-language')}
            options={options}
            value={lang}
            onSelect={changeLanguage}
          />
        </div>
      </header>
      <TabPanel className={layout.panel} id={id} value={view} tabIndex={-1}>
        {view === 'system' ? (
          <Specimens example={example} reset={reset} />
        ) : (
          <Workspace example={example} />
        )}
      </TabPanel>
    </Surface>
  );
}
