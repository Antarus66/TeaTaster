import { Button } from '../design-system';
import MemberHeading from '../components/MemberHeading';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import dynamic from 'next/dynamic';
import { useDraft } from '../components/Drafts';
import { api } from '@/shared/http';
import { useSession } from '../components/session';
import { AromaTree } from '../models/aroma/AromaTree';
import { Wheel } from '../models/aroma/RawAromaTree';
import { validateWheel } from '../models/drafts';
import Timeline from '../components/Timeline';
import { useSquare } from '../components/useSquare';
const Circle = dynamic(() => import('../components/degustation/aroma-circle/AromaCircle'), {
  ssr: false,
});
function Preview() {
  const { t } = useTranslation(),
    { ready, start } = useDraft();
  const [tree, set] = useState<AromaTree>(),
    [failed, fail] = useState(false);
  const { ref, size } = useSquare();
  useEffect(() => {
    let active = true;
    api<Wheel>('wheels/current/')
      .then((w) => {
        validateWheel(w, true);
        if (active) set(new AromaTree(w.root));
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <div ref={ref} className="preview">
      {failed ? (
        <p role="alert">{t('ui.wheelMissing')}</p>
      ) : tree && size > 0 ? (
        <Circle
          width={size}
          aromaTree={tree}
          preview
          onPick={ready ? (n) => start(undefined, n.id) : undefined}
        />
      ) : (
        t('ui.loading')
      )}
    </div>
  );
}
export default function Home() {
  const { user, login, failed } = useSession(),
    { ready, start, resume, draft } = useDraft(),
    { t } = useTranslation();
  if (user === undefined || failed) return null;
  const actions = (
    <div className="actions">
      {draft && (
        <Button className="btn" onClick={resume}>
          {t('ui.resume')}
        </Button>
      )}
      <Button variant="primary" className="btn primary" disabled={!ready} onClick={() => start()}>
        {t('degustation.start-degustation')}
      </Button>
      {!user && (
        <Button variant="quiet" className="quiet" onClick={login}>
          {t('ui.keep')}
        </Button>
      )}
    </div>
  );
  return user ? (
    <main className="paper listing">
      <MemberHeading resume={draft ? resume : undefined} start={() => start()} ready={ready} />
      <Timeline key={user.id} start={() => start()} />
    </main>
  ) : (
    <main className="paper guest">
      <section>
        <h1>{t('ui.headline')}</h1>
        <p>{t('ui.intro')}</p>
        {actions}
        <ol>
          {[1, 2, 3].map((n) => (
            <li key={n}>
              <b>{t('ui.step' + n)}</b>
              <div>{t('ui.help' + n)}</div>
            </li>
          ))}
        </ol>
      </section>
      <Preview />
    </main>
  );
}
