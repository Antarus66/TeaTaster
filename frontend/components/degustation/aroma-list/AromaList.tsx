import { useTranslation } from 'react-i18next';

import { Aroma } from '../../../models/aroma/AromaTree';
import { groups } from '../../../models/groups';
import { toggle } from '../../../models/drafts';
import { useDraft } from '../../Drafts';

export default function AromaList({ selected }: { selected: Aroma[] }) {
  const { draft, edit } = useDraft();
  const { t, i18n } = useTranslation();
  return (
    <div className="tray" aria-label={t('ui.selections')}>
      {draft &&
        groups(draft, selected, i18n.language).map(({ number, items }) => (
          <div
            key={number}
            className={number ? 'group' : ''}
            aria-current={number === draft.current}
          >
            {number > 0 && (
              <div>
                {t('ui.infusion', { number })}
                {number === draft.current ? ' · ' + t('ui.current') : ''} ·{' '}
                {t('ui.count', { count: items.length })}
              </div>
            )}
            <div className="chips">
              {items.map((n) => {
                const name = n.label(i18n.language);
                return (
                  <span key={n.id} className="pill" style={{ backgroundColor: n.getColor() }}>
                    {name}
                    <button
                      aria-label={
                        t('ui.remove', { label: name }) +
                        (number ? ' · ' + t('ui.infusion', { number }) : '')
                      }
                      onClick={() => void edit((d) => (d.pending ? d : toggle(d, n.id, number)))}
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        ))}
    </div>
  );
}
