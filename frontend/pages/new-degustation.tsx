import Tracking from '../components/Tracking'
import {toggle} from '../models/drafts'
import { NextPage } from 'next';
import dynamic from 'next/dynamic';
import {
  useEffect, useMemo, useRef, useState,
} from 'react';
import { Snackbar } from '@mui/material';
import {useDraft} from '../components/Drafts'
import AromaList from '../components/degustation/aroma-list/AromaList';
import { Aroma, AromaTree } from '../models/aroma/AromaTree';
import styles from './new-degustation.module.css';

const AromaCircle = dynamic(() => import('../components/degustation/aroma-circle/AromaCircle'), { ssr: false });

const NewDegustation: NextPage = () => {
  const chartAreaRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);
  const {draft,edit}=useDraft()
  const [showAlreadyPicked, setShowAlreadyPicked] = useState<boolean>(false);

  useEffect(() => {
    const area = chartAreaRef.current;
    if (!area) return undefined;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setChartWidth(Math.max(0, Math.floor(Math.min(width, height))));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  const wheel=draft?.wheel
  const aromaTree=useMemo(()=>wheel&&new AromaTree(wheel.root),[wheel])
  const pickedAromas=aromaTree?.leaves().filter(n=>draft?.picks[n.id])||[]
  function handlePickAroma(n:Aroma){
   void edit(d=>{
    if(d.picks[n.id] && !d.tracking){setShowAlreadyPicked(true);return d}
    return toggle(d,n.id)
   })
  }
  function handleUnpickAroma(n:Aroma){
   void edit(d=>toggle(d,n.id))
  }

  return (
    <div className={styles.page}>
      <div className="tastingControls">{draft&&<Tracking key={draft.revision} draft={draft} selected={pickedAromas}/>}</div>
      <div className={styles.chartArea} ref={chartAreaRef}>
        {chartWidth > 0 && aromaTree && (
          <AromaCircle selected={pickedAromas.map(n=>n.id)} aromaTree={aromaTree} width={chartWidth} onPick={handlePickAroma}/>
        )}
      </div>
      <AromaList selected={pickedAromas} onUnselect={handleUnpickAroma}/>
      <Snackbar
        open={showAlreadyPicked}
        message="This aroma is already here!"
        autoHideDuration={1000}
        onClose={() => setShowAlreadyPicked(false)}
      />
    </div>
  );
};

export default NewDegustation;
