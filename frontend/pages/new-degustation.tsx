import { useTranslation } from 'react-i18next';
import Save from '../components/Save';
import Tracking from '../components/Tracking';
import { toggle } from '../models/drafts';
import { NextPage } from 'next';
import dynamic from 'next/dynamic';
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { useDraft } from '../components/Drafts';
import AromaList from '../components/degustation/aroma-list/AromaList';
import { Aroma, AromaTree } from '../models/aroma/AromaTree';
import styles from './new-degustation.module.css';

const AromaCircle = dynamic(() => import('../components/degustation/aroma-circle/AromaCircle'), {
  ssr: false,
});

const NewDegustation: NextPage = () => {
  const { t } = useTranslation();
  const chartAreaRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);
  const { draft, edit } = useDraft();

  useEffect(() => {
    const area = chartAreaRef.current;
    if (!area) return undefined;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      // Mirror the space above the workspace below the wheel to center it in the viewport.
      const availableHeight = height - area.getBoundingClientRect().top;
      setChartWidth(Math.max(0, Math.floor(Math.min(width, availableHeight))));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  const wheel = draft?.wheel;
  const aromaTree = useMemo(() => wheel && new AromaTree(wheel.root), [wheel]);
  const pickedAromas = aromaTree?.leaves().filter((n) => draft?.picks[n.id]) || [];
  function handlePickAroma(n: Aroma) {
    void edit((d) => {
      return toggle(d, n.id);
    });
  }

  return (
    <div className={styles.page}>
      <div className="tastingControls">
        {draft && !draft.pending && (
          <Tracking key={draft.revision} draft={draft} selected={pickedAromas} />
        )}
        <Save />
      </div>
      <div
        className={styles.workspace}
        ref={chartAreaRef}
        style={{ '--diameter': chartWidth + 'px' } as CSSProperties}
      >
        <div className={styles.chartArea}>
          {chartWidth > 0 && aromaTree && (
            <AromaCircle
              selected={pickedAromas
                .filter((n) => !draft?.tracking || draft.picks[n.id].includes(draft.current))
                .map((n) => n.id)}
              aromaTree={aromaTree}
              width={chartWidth}
              onPick={draft?.pending ? undefined : handlePickAroma}
            />
          )}
        </div>
        {draft?.pending ? <p>{t('ui.pending')}</p> : <AromaList selected={pickedAromas} />}
      </div>
    </div>
  );
};

export default NewDegustation;
