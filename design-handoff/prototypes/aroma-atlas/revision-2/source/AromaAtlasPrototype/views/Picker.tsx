import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, FlavorChip, Heading, ProfileNumber, Select, Text } from '@/design-system';
import type { ProfileGroup } from '@/shared/types/profile';
import type { Intensity } from '@/shared/types/tasting';
import type { Vocabulary } from '@stories/AromaAtlasPrototype/atlas';
import { Motif } from '@stories/AromaAtlasPrototype/Illustrations';
import s from '@stories/AromaAtlasPrototype/Study.module.css';

type Props = {
  book: Vocabulary;
  section: number;
  inspect: (section: number) => void;
  groups: ProfileGroup[];
  current: number;
  edit: (number: number) => void;
  toggle: (id: string) => void;
  update: (group: ProfileGroup) => void;
  reset: () => void;
};

const scores: Intensity[] = [1, 2, 3, 4, 5];

export function Picker({
  book,
  section,
  inspect,
  groups,
  current,
  edit,
  toggle,
  update,
  reset,
}: Props) {
  const { t, i18n } = useTranslation();
  const uk = i18n.language === 'ua';
  const { families, taste, character } = book;
  const sections = [
    ...families,
    { name: t('aromas.taste'), notes: taste },
    { name: t('aromas.character'), notes: character },
  ];
  const family = families[section];
  const group = groups[current - 1];
  const inventory = sections.flatMap((row) => row.notes);
  const selected = inventory.filter((note) => group.picks.includes(note.id));
  const names = sections.map(({ name, notes }, i) => (
    <option key={i} value={i}>
      {name} · {notes.length}
    </option>
  ));
  const browse = (event: ChangeEvent<HTMLSelectElement>) => inspect(Number(event.target.value));
  const infusions = groups.map(({ number = 1 }) => {
    const choose = () => edit(number);
    return (
      <ProfileNumber
        key={number}
        number={number}
        label={t('ui.infusion', { number })}
        active={current === number}
        onClick={choose}
      />
    );
  });
  const notes = sections[section].notes.map((n) => {
    const pick = () => toggle(n.id);
    const chosen = group.picks.includes(n.id);
    return (
      <Button
        key={n.id}
        data-choice={n.id}
        variant="quiet"
        className={s.option}
        aria-pressed={chosen}
        onClick={pick}
        style={{ backgroundColor: chosen ? n.wash : undefined }}
      >
        {n.label}
      </Button>
    );
  });
  const options = scores.map((value) => (
    <option key={value} value={value}>
      {value}
    </option>
  ));
  const rows = selected.map(({ id, label, wash }) => {
    const change = (e: ChangeEvent<HTMLSelectElement>) => {
      const rating = scores.find((value) => value === Number(e.target.value));
      const intensities = { ...group.intensities };

      if (rating) intensities[id] = rating;
      else delete intensities[id];

      update({ ...group, intensities });
    };
    const aroma = !taste.some((n) => n.id === id) && !character.some((n) => n.id === id);
    return (
      <div key={id} className={s.row}>
        <FlavorChip
          id={id}
          label={label}
          color={wash}
          variant="live"
          onRemove={toggle}
          removeLabel={(uk ? 'Прибрати ' : 'Remove ') + label}
        />
        {aroma && (
          <Select
            data-score={id}
            aria-label={t('ui.intensityFor', { aroma: label })}
            density="compact"
            className={s.score}
            value={group.intensities?.[id] ?? ''}
            onChange={change}
          >
            <option value="">—</option>
            {options}
          </Select>
        )}
      </div>
    );
  });
  const clear = () => update({ ...group, picks: [], intensities: {} });
  return (
    <section className={s.picker} aria-label={t('profile.wheel')}>
      <div className={s.summary}>
        <Heading size="card">{t('ui.infusion', { number: current })}</Heading>
        <Button variant="quiet" onClick={reset}>
          {uk ? 'Відновити приклад' : 'Reset sample'}
        </Button>
      </div>
      <div className={s.numbers}>{infusions}</div>
      <div className={s.browse}>
        {family && (
          <svg aria-hidden="true" viewBox="-54 -54 108 108" width="46" height="46">
            <circle r="53" fill={family.wash} opacity=".42" />
            <Motif id={family.motif} ink={family.ink} size={86} />
          </svg>
        )}
        <Select
          aria-label={uk ? 'Група нот' : 'Note family'}
          data-family=""
          value={section}
          onChange={browse}
        >
          {names}
        </Select>
      </div>
      <div className={s.options}>{notes}</div>
      <div className={s.summary}>
        <Heading>
          {t('ui.selections')} · {rows.length}
        </Heading>
        <Button variant="quiet" disabled={!rows.length} onClick={clear}>
          {uk ? 'Очистити' : 'Clear'}
        </Button>
      </div>
      <Text tone="muted">
        {uk
          ? 'Інтенсивність аромату 1–5. Риска означає, що оцінки немає.'
          : 'Aroma intensity 1–5. A dash means unrated.'}
      </Text>
      <div className={s.rows}>{rows}</div>
      {!rows.length && <Text tone="muted">{t('profile.empty')}</Text>}
    </section>
  );
}
