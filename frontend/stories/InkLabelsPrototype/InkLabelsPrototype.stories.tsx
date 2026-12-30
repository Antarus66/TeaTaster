// Selected A · Flowing labels, revision 1. Disposable review of the 128-aroma Ink currents wheel.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { useDraft } from '@/features/tasting';
import { toggle } from '@/features/tasting/models/selections';
import type { AromaTree } from '@/shared/models/wheel';
import { catalog, LiveFixture, liveDraft } from '@stories/tasting/LiveFixture';
import { Bands } from '@stories/InkLabelsPrototype/Bands';
import { GroupDialog } from '@stories/InkLabelsPrototype/Reader';
import s from '@stories/InkLabelsPrototype/InkLabels.module.css';

const draft = {
  ...liveDraft,
  id: 'ink-labels',
  wheel: { ...catalog.editions.brush, alternatives: [] },
  current: 1,
  picks: { jasmine: [1], lemon: [1], 'light-honey': [1] },
};

// Only the story adds a layer to the lazy-loaded live wheel. Leave its gesture
// handlers, pinned colors, infusion controls and profile projections intact.
function useLiveWheel(host: RefObject<HTMLDivElement | null>) {
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const root = host.current;

    if (!root) return;

    const size = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width <= 620));
    let wheel: SVGSVGElement | null = null;
    function findWheel() {
      const current =
        root?.querySelector<SVGSVGElement>('[data-interactive="true"] > svg[data-artwork="ink"]') ??
        null;

      if (current === wheel) return;

      size.disconnect();
      wheel = current;

      if (wheel) size.observe(wheel);

      setSvg(wheel);
    }
    const mount = new MutationObserver(findWheel);
    mount.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-interactive'],
    });
    findWheel();
    return () => {
      size.disconnect();
      mount.disconnect();
    };
  }, [host]);

  return { svg, compact };
}

function Study({ host }: { host: RefObject<HTMLDivElement | null> }) {
  const { svg, compact } = useLiveWheel(host);
  const { draft, edit } = useDraft();
  const { i18n } = useTranslation();
  const [group, open] = useState<AromaTree>();

  if (!draft || !svg?.parentElement) return null;

  const selected = Object.keys(draft.picks).filter(
    (id) => !draft.tracking || draft.picks[id].includes(draft.current),
  );
  const pick = (id: string) => void edit((current) => toggle(current, id));
  const options = { language: i18n.language, selected, pick, compact, open };
  const close = () => open(undefined);
  return (
    <>
      {createPortal(<Bands {...options} />, svg)}
      {group && <GroupDialog {...options} group={group} close={close} />}
    </>
  );
}

function Preview() {
  const host = useRef<HTMLDivElement>(null);
  const study = <Study host={host} />;
  return (
    <div ref={host} className={s.study}>
      <LiveFixture draft={draft} granted stylesEnabled={false} afterWorkspace={study} />
    </div>
  );
}

const meta = {
  title: 'Tea views/Ink currents labels',
  component: Preview,
  parameters: { layout: 'fullscreen', nextjs: { router: { pathname: '/new-degustation' } } },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Flowing labels' };
