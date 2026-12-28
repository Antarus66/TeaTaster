// Disposable Storybook study. No admin credentials, requests or persisted state.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, Heading, Icon } from '@/design-system';
import { WheelPreview } from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview';
import { artwork, isPremium, premium } from '@/design-system/profile/styles/catalog';
import { languageFor } from '@/shared/i18n/format';
import { labels } from '@stories/WheelAvailabilityPrototype/labels';
import s from '@stories/WheelAvailabilityPrototype/study.module.css';

const free = ['minimal', 'room', 'lotus'] as const;
const wheels = [...free, ...premium];
type Key = (typeof wheels)[number];
type Catalog = { enabled: Key[]; primary: Key };
const initial: Catalog = { primary: 'minimal', enabled: ['minimal', 'room', 'brush', 'folds'] };

function available(value: Catalog, target: Key, on: boolean): Catalog {
  const enabled = wheels.filter(
    (key) => key === value.primary || (key === target ? on : value.enabled.includes(key)),
  );
  return { ...value, enabled };
}

function Preview({ variant }: { variant: 'A' }) {
  const { t, i18n } = useTranslation();
  const copy = labels[languageFor(i18n.language).key];
  const [value, save] = useState(initial);
  const [message, announce] = useState('');
  function name(key: Key) {
    if (isPremium(key)) return t('styleGallery.' + artwork[key]) + ' · ' + t('styleGallery.' + key);

    return key === 'room' ? 'T room' : key === 'minimal' ? 'Minimalist' : t('styleGallery.lotus');
  }

  function update(next: Catalog, text: string) {
    save(next);
    announce(text);
  }

  function entry(key: Key) {
    const title = name(key);
    const enabled = value.enabled.includes(key);
    const primary = value.primary === key;
    const state = enabled ? copy.on : copy.off;
    const makeDefault = () => update({ ...value, primary: key }, copy.current + ' · ' + title);
    const change = () =>
      update(available(value, key, !enabled), title + ' · ' + (enabled ? copy.off : copy.on));

    return (
      <li className={s.item} data-id={key} data-on={enabled} key={key}>
        <span className={s.art} aria-hidden="true" inert>
          <WheelPreview wheel={key} open={false} phone />
        </span>
        <div className={s.title}>
          <strong>{title}</strong>
          {isPremium(key) && <span className={s.note}>{copy.previewOnly}</span>}
        </div>
        <div className={s.default}>
          {primary ? (
            <span className={s.tag}>
              <Icon glyph="Lock" />
              {copy.current}
            </span>
          ) : (
            !isPremium(key) &&
            enabled && (
              <Button
                variant="quiet"
                className={s.make}
                data-make={key}
                aria-label={copy.makeDefault + ' · ' + title}
                onClick={makeDefault}
              >
                {copy.makeDefault}
              </Button>
            )
          )}
        </div>
        <Button
          className={s.toggle}
          variant="quiet"
          role="switch"
          aria-label={title}
          aria-checked={enabled}
          disabled={primary}
          onClick={change}
        >
          {state}
          <span aria-hidden="true" />
        </Button>
      </li>
    );
  }

  function group(keys: readonly Key[], heading: string, note: string) {
    return (
      <section className={s.group}>
        <div className={s.heading}>
          <Heading level={2}>{heading}</Heading>
          <span className={s.note}>{note}</span>
        </div>
        <ul className={s.items}>{keys.map(entry)}</ul>
      </section>
    );
  }

  return (
    <main className={s.page} data-variant={variant}>
      <div className={s.content}>
        <div className={s.trail}>
          <Icon glyph="Leaf" />
          <span>Tea Wheel</span>
          <span aria-hidden="true">/</span>
          {copy.admin}
        </div>
        <header className={s.header}>
          <Heading level={1}>{copy.title}</Heading>
          <span className={s.counter}>
            {copy.visible}{' '}
            <strong>
              {value.enabled.length} / {wheels.length}
            </strong>
          </span>
        </header>
        <p className={s.help}>{copy.help}</p>
        {group(free, copy.free, copy.defaultHelp)}
        {group(premium, copy.samples, copy.sampleHelp)}
        <div className={s.feedback} role="status">
          {message || copy.live}
        </div>
      </div>
    </main>
  );
}
const meta = {
  title: 'Pages/Prototypes/Wheel availability',
  component: Preview,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · Immediate switches', args: { variant: 'A' } };
