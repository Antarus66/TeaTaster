// Three disposable treatments of the current 128-aroma Ink currents wheel.
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { useDraft } from '@/features/tasting';
import { toggle } from '@/features/tasting/models/selections';
import type { AromaTree } from '@/shared/models/wheel';
import { catalog, LiveFixture, liveDraft } from '@stories/tasting/LiveFixture';
import { Bands, type Treatment, families } from '@stories/InkLabelsPrototype/Bands';
import { Reader, GroupDialog } from '@stories/InkLabelsPrototype/Reader';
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

function Study({
  treatment,
  host,
}: {
  treatment: Treatment;
  host: RefObject<HTMLDivElement | null>;
}) {
  const { svg, compact } = useLiveWheel(host);
  const { draft, edit } = useDraft();
  const { i18n } = useTranslation();
  const [family, inspect] = useState<AromaTree | undefined>(families[2]);
  const [group, open] = useState<AromaTree>();

  useEffect(() => {
    if (treatment !== 'reader' || !family || group || !svg) return;

    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;

      inspect(undefined);
      svg?.querySelector<SVGGElement>('[data-ink-study] [aria-expanded="true"]')?.focus();
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [family, group, svg, treatment]);

  if (!draft || !svg?.parentElement) return null;

  const selected = Object.keys(draft.picks).filter(
    (id) => !draft.tracking || draft.picks[id].includes(draft.current),
  );
  const pick = (id: string) => void edit((current) => toggle(current, id));
  const options = { language: i18n.language, selected, pick, compact, open };
  const close = () => open(undefined);
  const choose = (next: AromaTree) => inspect(next === family ? undefined : next);
  return (
    <>
      {createPortal(
        <Bands {...options} treatment={treatment} active={family} choose={choose} />,
        svg,
      )}
      {treatment === 'reader' &&
        family &&
        createPortal(<Reader {...options} family={family} choose={choose} />, svg.parentElement)}
      {group && <GroupDialog {...options} group={group} close={close} />}
    </>
  );
}

function Preview({ treatment }: { treatment: Treatment }) {
  const host = useRef<HTMLDivElement>(null);
  const study = <Study treatment={treatment} host={host} />;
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
  argTypes: { treatment: { control: false } },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const A: Story = { name: 'A · Flowing labels', args: { treatment: 'flow' } };
export const B: Story = { name: 'B · Paired rim', args: { treatment: 'rim' } };
export const C: Story = { name: 'C · Family reader', args: { treatment: 'reader' } };
