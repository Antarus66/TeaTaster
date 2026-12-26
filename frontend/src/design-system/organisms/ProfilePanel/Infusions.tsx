import { useTranslation } from 'react-i18next';

import type { ProfileGroup } from '@/shared/types/profile';

import { Button, ReadingLine } from '@/design-system';
import type { Rows } from '@/design-system/organisms/ProfilePanel/useReveal';

import s from '@/design-system/organisms/ProfilePanel/ProfilePanel.module.css';

type SwatchProps = {
  rows: Rows['rows'];
  picks: ProfileGroup['picks'];
  trace?: string;
};

function AromaSwatches({ rows, picks, trace }: SwatchProps) {
  const markers = rows
    .filter((item) => picks.includes(item.id))
    .map((item) => (
      <i
        key={item.id}
        title={item.label}
        data-traced={item.id === trace}
        style={{ backgroundColor: item.color }}
      />
    ));

  return (
    <span className={s.swatches} aria-hidden="true">
      {markers}
    </span>
  );
}

type InfusionProps = Rows & { names: (group: ProfileGroup) => string };

export function Infusions({ groups, rows, selection, select, names }: InfusionProps) {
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
            <span className={s.hidden}>{t('ui.infusion', { number })}</span>
            <span aria-hidden>{number}</span>
          </b>
        )}{' '}
        <AromaSwatches rows={rows} picks={picks} trace={trace} />
        <ReadingLine fields={[...fields]} /> <small>{names(group) || t('ui.noPicks')}</small>
      </>
    );

    if (!number) {
      return (
        <div key="session" className={s.session}>
          {content}
        </div>
      );
    }

    const selectGroup = () => select({ kind: 'group', number });

    return (
      <Button
        key={number}
        className={s.infusion}
        aria-pressed={active}
        data-reveal={active || (match && selection.kind === 'aroma')}
        data-quiet={!!trace && !match}
        onClick={selectGroup}
      >
        {content}
      </Button>
    );
  });
}
