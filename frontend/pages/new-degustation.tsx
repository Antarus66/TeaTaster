import { useTranslation } from 'react-i18next';
import dynamic from 'next/dynamic';
import { useMemo, useState, useEffect, useRef } from 'react';
import { useDraft } from '../components/Drafts';
import { useSquare } from '../components/useSquare';
import { AromaTree } from '../models/aroma/AromaTree';
import { toggle } from '../models/drafts';
import Save from '../components/Save';
import Tracking from '../components/Tracking';
import AromaList from '../components/degustation/aroma-list/AromaList';
const Circle = dynamic(() => import('../components/degustation/aroma-circle/AromaCircle'), {
  ssr: false,
});
export default function Workspace() {
  const { t } = useTranslation(),
    { draft, edit } = useDraft(),
    { ref, size } = useSquare();
  const draftId = draft?.id;
  const [detailsId, setDetailsId] = useState(() => {
    try {
      return typeof window === 'undefined' ? null : sessionStorage.getItem('tea.details');
    } catch {
      return null;
    }
  });
  const details = detailsId === draftId;
  function switchPane() {
    setDetailsId(details ? null : (draftId ?? null));
    try {
      if (details) sessionStorage.removeItem('tea.details');
      else if (draftId) sessionStorage.setItem('tea.details', draftId);
    } catch {
      // A reload will return to the selections pane.
    }
  }
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    function resize() {
      if (!viewport || !area.current) return;
      if (viewport.scale === 1)
        area.current.style.setProperty('--visible-height', viewport.height + 'px');
      else area.current.style.removeProperty('--visible-height');
      if (document.activeElement?.matches('input, textarea, select'))
        document.activeElement.scrollIntoView({ block: 'nearest' });
    }
    viewport.addEventListener('resize', resize);
    resize();
    return () => viewport.removeEventListener('resize', resize);
  }, []);
  const wheel = draft?.wheel;
  const tree = useMemo(() => wheel && new AromaTree(wheel.root), [wheel]);
  const picks = tree?.leaves().filter((n) => draft?.picks[n.id]) || [];
  const active = details || !!draft?.pending;
  return (
    <div ref={area} className="workspace" data-details={active}>
      <section className="panel details" aria-label={t('ui.details')}>
        <h2>{t('ui.details')}</h2>
        {draft && <Save key={draft.id} />}
      </section>
      <div className="circle" ref={ref}>
        {size > 0 && tree && draft && (
          <Circle
            width={size}
            aromaTree={tree}
            selected={picks
              .filter((n) => !draft.tracking || draft.picks[n.id].includes(draft.current))
              .map((n) => n.id)}
            onPick={
              draft.pending ? undefined : (n) => void edit((d) => (d.pending ? d : toggle(d, n.id)))
            }
          />
        )}
      </div>
      <button
        className="btn switch"
        disabled={!!draft?.pending}
        aria-expanded={active}
        onClick={switchPane}
      >
        {t(active ? 'ui.selections' : 'ui.details')}
      </button>
      <section className="panel picks">
        <h2>{t('ui.infusions')}</h2>
        {draft && !draft.pending && (
          <>
            <Tracking draft={draft} selected={picks} />
            <AromaList selected={picks} />
          </>
        )}
        {draft?.pending && <p>{t('ui.pending')}</p>}
      </section>
    </div>
  );
}
