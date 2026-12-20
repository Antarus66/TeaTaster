import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AromaTree } from '../models/aroma/AromaTree';
import { Wheel } from '../models/aroma/RawAromaTree';
import { validateWheel } from '../models/drafts';
import AromaCircle from './degustation/aroma-circle/AromaCircle';

export function adapt(wheel: Omit<Wheel, 'id'>) {
  try {
    validateWheel(wheel);
    return new AromaTree(wheel.root);
  } catch {
    return null;
  }
}

export default function ReviewWheel({
  wheel,
  selected,
}: {
  wheel: Omit<Wheel, 'id'>;
  selected: string[];
}) {
  const { t } = useTranslation();
  const tree = useMemo(() => adapt(wheel), [wheel]);
  const area = useRef<HTMLDivElement>(null);
  const [width, size] = useState(0);
  useEffect(() => {
    if (!area.current) return;
    const observer = new ResizeObserver(([entry]) => size(entry.contentRect.width));
    observer.observe(area.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={area} style={{ maxWidth: '82vh', margin: 'auto' }}>
      {!tree ? (
        <p role="alert">
          {t('ui.wheelMissing')} <button onClick={() => location.reload()}>{t('ui.retry')}</button>
        </p>
      ) : (
        width > 0 && <AromaCircle width={width} aromaTree={tree} selected={selected} />
      )}
    </div>
  );
}
