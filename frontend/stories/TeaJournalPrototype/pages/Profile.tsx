import { useId, useState } from 'react';
import * as D from '@/design-system';
import { cameraLabels } from '@/design-system/labels/profile';
import { Result } from '@/design-system/organisms/Result/Result';
import ReviewWheel from '@/design-system/organisms/ReviewWheel';
import { profileTree, profileResult } from '@stories/profile/profileFixtures';
import { labels, type Props } from '@stories/TeaJournalPrototype/copy';
import s from '@stories/TeaJournalPrototype/journal.module.css';

const groups = profileResult.groups;
const ids = Array.from(new Set(groups.flatMap((group) => group.picks)));
const notes = profileTree.leaves().filter((note) => ids.includes(note.id));

export function Profile({ example }: Props) {
  const { lang, t } = example;
  const copy = labels[lang];
  const [full, show] = useState(false);
  const [tab, setTab] = useState('aromas');
  const [zoom, set] = useState(100);
  const [trace, select] = useState('');
  const [pour, choose] = useState(0);
  const id = useId();
  const toggle = () => show(!full);
  const reset = () => set(100);
  const increase = () => set(zoom + 10);
  const decrease = () => set(zoom - 10);
  const clear = () => {
    select('');
    choose(0);
  };
  const options = notes.map((note) => ({ id: note.id, label: note.label(lang) }));
  const items = [
    { value: 'aromas', label: copy.aromas },
    { value: 'infusions', label: t('ui.reviewTitle') },
  ];
  const active = trace ? [trace] : pour ? groups[pour - 1].picks : ids;
  const numbers = groups.map((group, i) => {
    const number = i + 1;
    const pick = () => {
      select('');
      choose(pour === number ? 0 : number);
    };
    return (
      <D.ProfileNumber
        key={i}
        number={number}
        active={pour === number}
        highlighted={group.picks.includes(trace)}
        label={t('ui.infusion', { number })}
        onClick={pick}
      />
    );
  });
  const list = notes
    .filter((note) => !pour || active.includes(note.id))
    .map((note) => {
      const pick = () => {
        choose(0);
        select(trace === note.id ? '' : note.id);
      };
      return (
        <D.ProfileAroma
          key={note.id}
          label={note.label(lang)}
          color={note.getColor()}
          active={trace === note.id}
          onClick={pick}
        />
      );
    });
  const rows = groups.map((group, i) => {
    const pick = () => {
      select('');
      choose(i + 1);
    };
    return (
      <D.ReviewRow
        key={i}
        label={t('ui.infusion', { number: i + 1 })}
        active={pour === i + 1}
        onSelect={pick}
      >
        {group.temperature} °C · {group.seconds} s
      </D.ReviewRow>
    );
  });
  function change(value: string) {
    choose(0);
    select(value);
  }

  if (full) {
    return (
      <div className={s.result}>
        <D.Button variant="quiet" onClick={toggle}>
          ← {copy.return}
        </D.Button>
        <Result result={profileResult} />
      </div>
    );
  }

  return (
    <main className={s.profile}>
      <div className={s.lens}>
        <div style={{ width: zoom + '%', height: zoom + '%' }}>
          <ReviewWheel tree={profileTree} selected={active} />
        </div>
      </div>
      <div className={s.section}>
        <div className={s.row}>
          <D.Heading>{t('ui.selections')}</D.Heading>
          <D.AllControl label={t('ui.allAromas')} all={!trace && !pour} onAll={clear} />
        </div>
        <D.TraceSelect
          label={t('ui.aroma')}
          value={trace}
          options={options}
          onChange={change}
          summary={t('ui.picks', { total: active.length })}
        />
        <div className={s.numbers}>{numbers}</div>
        <D.Tabs
          id={id}
          placement="panel"
          label={t('profile.view')}
          items={items}
          value={tab}
          onChange={setTab}
        />
        <D.TabPanel id={id} value={tab} className={s.traces}>
          {tab === 'aromas' ? list : rows}
        </D.TabPanel>
        <D.CameraControls
          labels={cameraLabels(t)}
          onZoomIn={increase}
          onZoomOut={decrease}
          onReset={reset}
          zoomInDisabled={zoom >= 150}
          zoomOutDisabled={zoom <= 70}
          summary={zoom + '%'}
        />
        <D.Button variant="primary" onClick={toggle}>
          {copy.profile} →
        </D.Button>
      </div>
    </main>
  );
}
