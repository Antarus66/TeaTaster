/// <reference types="vite/types/importMeta.d.ts" />
import { useEffect, useId, useState } from 'react';
import { Link, TabPanel, Tabs } from '@/design-system';
import type { View } from '@/shared/types/profile';
import { available, type Row, type Target } from '@stories/wheelCatalog/data/model';
import { useLabels } from '@stories/wheelCatalog/labels';
import { PreviewBoundary, Scene, Unavailable } from '@stories/wheelCatalog/Scene';
import s from '@stories/wheelCatalog/library.module.css';

const prints = import.meta.glob<string | { src: string }>('./prints/*.jpg', {
  import: 'default',
  eager: true,
});

function print(name: string) {
  const image = prints['./prints/' + name + '.jpg'];
  return typeof image === 'string' ? image : image?.src;
}

export function specimen(row: Row, view: View) {
  const story = row.stories[view];
  return story?.startsWith('print:')
    ? print('atlas-' + story.slice(6))
    : print(row.name.toLowerCase().replaceAll(' ', '-') + '-' + view);
}

function destination(id: Target, locale: string) {
  return id.startsWith('print:')
    ? print('atlas-' + id.slice(6))
    : './?path=/story/' + id + '&globals=locale:' + locale;
}

function Still({ src, label }: { src: string; label: string }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => {
    const image = new Image();
    image.onload = () => setStatus('ready');
    image.onerror = () => setStatus('failed');
    image.src = src;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [src]);

  if (status === 'failed') return <Unavailable />;

  return (
    <div
      role="img"
      aria-label={label}
      aria-busy={status === 'loading'}
      className={s.print}
      style={{ backgroundImage: 'url("' + src + '")' }}
    />
  );
}

export function Preview({ row }: { row: Row }) {
  const labels = useLabels();
  const id = useId();
  const views = available(row);
  const [view, setView] = useState<View>(views[0]);
  const items = views.map((v) => ({ value: v, label: labels.view[v] }));
  const story = row.stories[view];
  const more = Object.entries(row.variants?.[view] ?? {}).map(([name, target]) => (
    <Link
      key={name}
      data-version={name}
      data-target={target}
      href={destination(target, labels.locale)}
      target="_blank"
      rel="noreferrer"
    >
      {name}
    </Link>
  ));
  const interactive = row.stage === 'edition' && row.interactive;
  const source = row.source.includes('+')
    ? (row.stage === 'edition' ? 'TeaRoom · ' : '') + labels.note
    : row.source;
  const caption = interactive ? source + ' ' + labels.aromas + ' · ' + labels.infusions : source;
  const action = story?.startsWith('print:') ? labels.print : labels.open;
  return (
    <div className={s.preview}>
      <Tabs
        id={id}
        placement="panel"
        label={labels.views}
        value={view}
        items={items}
        onChange={setView}
      />
      <TabPanel id={id} value={view} className={s.picture}>
        <PreviewBoundary key={view}>
          {interactive ? (
            <Scene style={row.id} view={view} />
          ) : (
            <Still src={specimen(row, view)} label={row.name + ' · ' + labels.long[view]} />
          )}
        </PreviewBoundary>
        <p>{caption}</p>
        {story && (
          <Link
            data-target={story}
            href={destination(story, labels.locale)}
            target="_blank"
            rel="noreferrer"
          >
            {action} ↗
          </Link>
        )}
        {more.length > 0 && (
          <div className={s.versions}>
            <b>{labels.versions}</b>
            {more}
          </div>
        )}
      </TabPanel>
    </div>
  );
}
