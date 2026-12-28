import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import dynamic from 'next/dynamic';

import type { WheelEdition } from '@/shared/types/wheel';
import { Button, LegalFooter, FlowingProvider, FamilyBrowser } from '@/design-system';
import { MemberHeading, Timeline } from '@/features/history';
import { useDraft } from '@/features/tasting';
import { readCurrentWheel } from '@/features/shell/services/wheel';
import { useSession } from '@/features/account';
import { AromaTree, isCitrus, isFlowing, publishedWheel, type Aroma } from '@/shared/models/wheel';
import { useSquare } from '@/shared/hooks';

import homeStyles from '@/features/shell/components/Home/Home.module.css';
import listingStyles from '@/design-system/styles/layout/listing.module.css';

const Circle = dynamic(() => import('@/design-system/organisms/AromaCircle/AromaCircle'), {
  ssr: false,
});

function Preview() {
  const { t } = useTranslation();
  const { ready, start } = useDraft();
  const [preview, set] = useState<{ tree: AromaTree; edition?: WheelEdition }>();
  const [failed, fail] = useState(false);
  const { ref, size } = useSquare();

  useEffect(() => {
    let active = true;
    readCurrentWheel()
      .then((response) => {
        if (!active) return;

        const { root, edition } = publishedWheel(response);
        set({ tree: new AromaTree(root), edition });
      })
      .catch(() => {
        if (active) fail(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const flowing = isFlowing(preview?.edition);
  const compact = isCitrus(preview?.edition) ? size <= 620 : flowing && size <= 580;
  const startWithAroma = (n: Aroma) => start(undefined, n.id);

  return (
    <FlowingProvider>
      <div className={homeStyles.sample}>
        <div ref={ref} className={`preview ${homeStyles.preview}`}>
          {failed ? (
            <p role="alert">{t('ui.wheelMissing')}</p>
          ) : preview && size > 0 ? (
            <Circle
              width={size}
              aromaTree={preview.tree}
              preview
              previewEdition={preview.edition}
              flowing={flowing}
              onPick={ready ? startWithAroma : undefined}
            />
          ) : (
            t('ui.loading')
          )}
        </div>
        {compact && preview && size > 0 && (
          <FamilyBrowser
            tree={preview.tree}
            selected={[]}
            onPick={ready ? startWithAroma : undefined}
            hideOverview
          />
        )}
      </div>
    </FlowingProvider>
  );
}

function TastingSteps() {
  const { t } = useTranslation();
  const instructions = [1, 2, 3].map((n) => (
    <li key={n}>
      <b>{t('ui.step' + n)}</b>
      <div>{t('ui.help' + n)}</div>
    </li>
  ));

  return <ol>{instructions}</ol>;
}

export default function Home() {
  const { user, login, failed } = useSession();
  const { ready, start, resume, draft } = useDraft();
  const { t } = useTranslation();

  if (user === undefined || failed) return null;

  const startTasting = () => start();

  if (user) {
    return (
      <main className={`paper listing ${listingStyles.paper} ${listingStyles.listing}`}>
        <MemberHeading resume={draft ? resume : undefined} start={startTasting} ready={ready} />
        <Timeline owner={user.id} key={user.id} start={startTasting} />
      </main>
    );
  }

  const actions = (
    <div className={`actions ${listingStyles.actions}`}>
      {draft && (
        <Button className="btn" onClick={resume}>
          {t('ui.resume')}
        </Button>
      )}
      <Button variant="primary" className="btn primary" disabled={!ready} onClick={startTasting}>
        {t('degustation.start-degustation')}
      </Button>
      <Button variant="quiet" className="quiet" onClick={login}>
        {t('ui.keep')}
      </Button>
    </div>
  );

  return (
    <>
      <main className={`paper guest ${listingStyles.paper} ${homeStyles.guest}`}>
        <section>
          <h1>{t('ui.headline')}</h1>
          <p>{t('ui.intro')}</p>
          {actions}
          <TastingSteps />
        </section>
        <Preview />
      </main>
      <LegalFooter />
    </>
  );
}
