import { NextPage } from 'next';
import dynamic from 'next/dynamic';
import {
  useCallback, useEffect, useMemo, useRef, useState,
} from 'react';
import { Snackbar } from '@mui/material';
// import data from '../components/degustation/diagram/d3-data.json';
import {api} from '../components/session'
import AromaList from '../components/degustation/aroma-list/AromaList';
import { Aroma, AromaTree } from '../models/aroma/AromaTree';
import { Wheel } from '../models/aroma/RawAromaTree';
import styles from './new-degustation.module.css';

const AromaCircle = dynamic(() => import('../components/degustation/aroma-circle/AromaCircle'), { ssr: false });

const NewDegustation: NextPage = () => {
  const chartAreaRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);
  const [pickedAromas, setPickedAromas] = useState<Aroma[]>([]);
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

  const [wheel,setWheel]=useState<Wheel>()
  const [error,setError]=useState(false)
  useEffect(()=>{api<Wheel>('wheels/current/').then(setWheel).catch(()=>setError(true))},[])
  const aromaTree=useMemo(()=>wheel&&new AromaTree(wheel.root),[wheel])

  const handlePickAroma = useCallback((newAroma: Aroma) => {
    setPickedAromas((prevList) => {
      if (prevList.find((aroma) => aroma.id === newAroma.id)) {
        setShowAlreadyPicked(true);
        return prevList;
      }

      return [...prevList, newAroma];
    });
  }, [setPickedAromas, setShowAlreadyPicked]);

  const handleUnpickAroma = (removingAroma: Aroma) => {
    setPickedAromas((prevList) => prevList.filter(
      (item) => item.id !== removingAroma.id,
    ));
  };

  return (
    <div className={styles.page}>
      <div className={styles.chartArea} ref={chartAreaRef}>
        {error && <button onClick={()=>location.reload()}>Retry wheel</button>}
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
