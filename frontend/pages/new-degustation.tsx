import {
  Heading,
  Landscape,
  ScrollPanel,
  ScrollSummary,
  ScrollToolbar,
  Text,
} from '@/design-system';
import { phoneWheel } from '@/shared/hooks';
import { showDetails, toggleGroup } from '../models/phone';
import styles from '@/design-system/styles/phone.module.css';
import { useTranslation } from 'react-i18next';
import dynamic from 'next/dynamic';
import { useMemo, useState, useEffect, useRef } from 'react';
import { useDraft } from '../components/Drafts';
import { useSquare } from '@/shared/hooks';
import { AromaTree, type Aroma } from '@/domain/wheel';
import { toggle, setIntensity } from '../models/drafts';
import { type Draft } from '@/domain/tasting';
import { useSession } from '../components/session';
import { type api } from '@/shared/http';
import { SignInOptions } from '../components/SignIn';
import signInStyles from '../components/SignIn.module.css';
import Save from '../components/Save';
import ProfileWorkspace from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import { liveProfile } from '@/domain/profile';
import Tracking, { AssignmentDialog } from '../components/Tracking';
import AromaList from '../components/degustation/aroma-list/AromaList';
const Circle = dynamic(() => import('@/design-system/organisms/AromaCircle/AromaCircle'), {
  ssr: false,
});
export default function Workspace() {
  const [initialDetails] = useState(() => {
    try {
      return typeof window === 'undefined' ? null : sessionStorage.getItem('tea.details');
    } catch {
      return null;
    }
  });
  return (
    <LiveWorkspace
      initialDetails={initialDetails}
      remember={(id) => {
        try {
          if (id) sessionStorage.setItem('tea.details', id);
          else sessionStorage.removeItem('tea.details');
        } catch {
          // A reload will return to the selections pane.
        }
      }}
    />
  );
}

export function LiveWorkspace({
  initialDetails = null,
  remember,
  request,
}: {
  initialDetails?: string | null;
  remember?: (id: string | null) => void;
  request?: typeof api;
}) {
  const {
      t,
      i18n: { language },
    } = useTranslation(),
    { draft, edit } = useDraft(),
    { ref, size } = useSquare();
  const { user } = useSession();
  const guest = !!draft && !user;
  const draftId = draft?.id;
  const [assigning, setAssigning] = useState<{ draft: Draft; picks: Aroma[] }>();
  const [detailsId, setDetailsId] = useState(initialDetails);
  const details = detailsId === draftId;
  const [dimensions, measure] = useState({ width: 0, height: 0, wide: false });
  const [disclosures, setOpen] = useState<{
    id: string | undefined;
    groups: Set<number>;
  }>();
  const expanded = disclosures?.id === draftId ? disclosures?.groups : new Set<number>();
  const [selection, setTea] = useState<{ id: string; name: string; facts?: string }>();
  const phone = dimensions.width > 0 && dimensions.width <= 570;

  const showArt = dimensions.width > 570;
  function switchPane() {
    const next = details ? null : (draftId ?? null);
    setDetailsId(next);
    remember?.(next);
  }
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = window.visualViewport;

    function resize() {
      if (!area.current) return;
      measure({
        width: window.innerWidth,
        wide: window.matchMedia('(min-width: 1121px) and (min-height: 491px)').matches,
        height: viewport?.height ?? window.innerHeight,
      });
      if (!viewport) return;
      if (viewport.scale === 1)
        area.current.style.setProperty('--visible-height', viewport.height + 'px');
      else area.current.style.removeProperty('--visible-height');
    }
    window.addEventListener('resize', resize);
    viewport?.addEventListener('resize', resize);
    resize();
    return () => {
      window.removeEventListener('resize', resize);
      viewport?.removeEventListener('resize', resize);
    };
  }, []);
  // The new grid rows must be in the DOM before scrolling the focused field.
  useEffect(() => {
    const field = document.activeElement;
    if (field?.matches('input, textarea, select') && area.current?.contains(field))
      field.scrollIntoView({ block: 'center' });
  }, [dimensions]);
  const wheel = draft?.wheel;
  const tree = useMemo(() => wheel && new AromaTree(wheel.root), [wheel]);
  const profile = useMemo(
    () =>
      draft && tree
        ? liveProfile(draft, tree, language, (key) => t(key))
        : { tree: null, tracking: false, groups: [] },
    [draft, tree, language, t],
  );
  const tea = selection?.id === draftId ? selection : undefined;
  const picks = tree?.leaves().filter((n) => draft?.picks[n.id]) || [];
  const group = draft?.tracking ? draft.current : 0;
  const active = showDetails(draftId, detailsId, !!draft?.pending);
  const diameter = phoneWheel(dimensions.width, dimensions.height, active);
  const disclosure = phone
    ? {
        expanded: expanded ?? new Set<number>(),
        onToggle: (number: number) =>
          setOpen({
            id: draftId,
            groups: toggleGroup(expanded ?? new Set(), number),
          }),
      }
    : {};
  const trackingRef = useRef<HTMLDivElement>(null);
  function closeAssignment() {
    setAssigning(undefined);
    // Rotation can unmount the element to which Dialog normally returns focus.
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;
      const target = trackingRef.current?.querySelector<HTMLElement>(
        'input[type=checkbox], button',
      );
      if (target?.getClientRects().length) target.focus();
      else area.current?.querySelector<HTMLButtonElement>('.switch')?.focus();
    });
  }
  const tracking = draft && !draft.pending && (
    <ScrollToolbar ref={trackingRef}>
      <Tracking
        key={draft.id}
        phone={phone}
        draft={draft}
        onAssign={() => setAssigning({ draft, picks })}
      />
    </ScrollToolbar>
  );
  const reveal = () => {
    setDetailsId(draftId ?? null);
  };
  return (
    <ProfileWorkspace
      identity={draft ? draft.owner + ':' + draft.id : ''}
      mode="live"
      data={profile}
      current={group || undefined}
      pending={!!draft?.pending}
      title={tea?.name || t('ui.selectTea')}
      facts={tea?.facts}
      Scene={ProfileScene}
      Panel={ProfilePanel}
      onCurrent={(current) => {
        if (!draft || draft.pending || !draft.tracking || draft.current === current) return;
        setDetailsId(null);
        remember?.(null);
        void edit((d) =>
          d.id === draft.id &&
          d.owner === draft.owner &&
          d.tracking &&
          !d.pending &&
          d.current !== current
            ? { ...d, current }
            : d,
        );
      }}
    >
      {(editable) => (
        <div
          ref={area}
          className={`workspace ${styles.workspace}`}
          style={
            phone ? { gridTemplateRows: `auto ${diameter}px minmax(0,1fr) auto` } : undefined
          }
          data-details={active}
          data-compact-wheel={diameter !== undefined && diameter < 112}
        >
          <ScrollPanel
            title={t('ui.details')}
            className={`panel details ${styles.details}`}
            hideTitle={phone}
            compact={phone}
            toolbar={guest && dimensions.wide && tracking}
            decoration={guest && showArt && <Landscape scene="hills" />}
            footer={
              guest && (
                <footer
                  className={`${styles.guestFooter} ${signInStyles.footer}`}
                  role="group"
                  aria-label={t('ui.keep')}
                >
                  <Heading level={3} size="brewing">
                    {t('ui.keep')}
                  </Heading>
                  <SignInOptions />
                </footer>
              )
            }
          >
            {guest && (
              <Text tone="muted">
                {t('ui.shortLocal')}
              </Text>
            )}
            {draft && user && (
              <Save
                decoration={showArt && <Landscape scene="hills" />}
                tracking={dimensions.wide && tracking}
                request={request}
                key={draft.id}
                phone={phone}
                reveal={reveal}
                setTea={setTea}
              />
            )}
          </ScrollPanel>
          <div className="circle" ref={ref}>
            {editable && size > 0 && tree && draft && (
              <Circle
                key={draft.id + ':' + group + ':' + !!draft.pending}
                width={size}
                aromaTree={tree}
                intensity={
                  draft.pending
                    ? undefined
                    : {
                        values: draft.intensities?.[group],
                        change: (id, value) =>
                          void edit((d) =>
                            d.id === draft.id && (d.tracking ? d.current : 0) === group
                              ? setIntensity(d, id, value)
                              : d,
                          ),
                      }
                }
                selected={picks
                  .filter((n) => !draft.tracking || draft.picks[n.id].includes(draft.current))
                  .map((n) => n.id)}
                onPick={
                  draft.pending
                    ? undefined
                    : (n) => void edit((d) => (d.pending ? d : toggle(d, n.id)))
                }
              />
            )}
          </div>
          <ScrollSummary
            className={`btn switch ${styles.summary}`}
            disabled={!!draft?.pending}
            aria-expanded={active}
            onClick={switchPane}
          >
            {phone ? (
              <>
                <span>
                  <b>{t(active ? 'ui.selections' : 'ui.shortDetails')}</b> ·{' '}
                  {tea?.name || t('ui.selectTea')}
                </span>
                <span aria-hidden>{active ? '⌃' : '⌄'}</span>
              </>
            ) : (
              t(active ? 'ui.selections' : 'ui.details')
            )}
          </ScrollSummary>
          <ScrollPanel
            title={t('ui.selections')}
            className={`panel picks ${styles.picks}`}
            hideTitle={phone}
            compact={phone}
            toolbar={!dimensions.wide && tracking}
          >
            {draft && !draft.pending && (
              <AromaList
                selected={picks}
                decoration={showArt && <Landscape scene="valley" />}
                {...disclosure}
              />
            )}
            {draft?.pending && <p>{t('ui.pending')}</p>}
          </ScrollPanel>
          {assigning && assigning.draft.id === draftId && !draft?.pending && (
            <AssignmentDialog
              draft={assigning.draft}
              selected={assigning.picks}
              onClose={closeAssignment}
            />
          )}
        </div>
      )}
    </ProfileWorkspace>
  );
}
