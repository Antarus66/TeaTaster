import { useTranslation } from 'react-i18next';
import AromaListItem from './item/AromaListItem';
import styles from './AromaList.module.css';
import { Aroma } from '../../../models/aroma/AromaTree';
import { groups } from '../../../models/groups';
import { toggle } from '../../../models/drafts';
import { useDraft } from '../../Drafts';

export default function AromaList({ selected }: { selected: Aroma[] }) {
  const { draft, edit } = useDraft();
  const { t, i18n } = useTranslation();
  return (
    <div className={styles.container} aria-label={t('ui.selections')}>
      {draft &&
        groups(draft, selected, i18n.language).map(({ number, items }) => (
          <div key={number}>
            {number > 0 && <strong>{t('ui.infusion', { number })}</strong>}
            {items.map((n) => (
              <AromaListItem
                key={n.id}
                aroma={n}
                number={number}
                className={styles.aromaItem}
                onClick={() => void edit((d) => toggle(d, n.id, number))}
              />
            ))}
          </div>
        ))}
    </div>
  );
}
