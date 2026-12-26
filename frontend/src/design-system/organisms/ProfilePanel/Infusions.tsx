import { useTranslation } from 'react-i18next';

import type { ProfileGroup } from '@/domain/profile';

import { Button, ReadingLine } from '@/design-system';
import type { Rows } from '@/design-system/organisms/ProfilePanel/useReveal';

import s from '@/design-system/organisms/ProfilePanel/ProfilePanel.module.css';

export function Infusions({
  groups,
  rows,
  selection,
  select,
  names,
}: Rows & { names: (group: ProfileGroup) => string }) {
  const { t } = useTranslation();
  const trace = 'id' in selection ? selection.id : undefined;

  return groups.map((group) => {
    const { number, picks, fields } = group;
    const active = 'number' in selection && selection.number === number;
    const match = !!trace && picks.includes(trace);
    const content = (
      <>
        {number && (
          <b>
            <span className={s.hidden}>{t('ui.shortInfusion')}</span> {number}
          </b>
        )}{' '}
        <span className={s.swatches} aria-hidden="true">
          {rows
            .filter((item) => picks.includes(item.id))
            .map((item) => (
              <i
                key={item.id}
                title={item.label}
                data-traced={item.id === trace}
                style={{ backgroundColor: item.color }}
              />
            ))}
        </span>
        <ReadingLine fields={[...fields]} /> <small>{names(group) || t('ui.noPicks')}</small>
      </>
    );

    return number ? (
      <Button
        key={number}
        className={s.infusion}
        aria-pressed={active}
        data-reveal={active || (match && selection.kind === 'aroma')}
        data-quiet={!!trace && !match}
        onClick={() => select({ kind: 'group', number })}
      >
        {content}
      </Button>
    ) : (
      <div key="session" className={s.session}>
        {content}
      </div>
    );
  });
}
