import { useTranslation } from 'react-i18next';

import * as D from '@/design-system';

import schema from '../../aroma-schema.json';

const meta = { title: 'Atoms' };

export default meta;

export function Button(props: D.ButtonProps) {
  const { t } = useTranslation();

  return (
    <D.ActionRow>
      <D.Button {...props}>{t('ui.save')}</D.Button>
      <D.Button>{t('ui.cancel')}</D.Button>
      <D.Button variant="quiet">{t('ui.edit')}</D.Button>
      <D.Button disabled>{t('ui.save')}</D.Button>
      <D.Button busy>{t('ui.loading')}</D.Button>
    </D.ActionRow>
  );
}

Button.args = { variant: 'primary', busy: false, disabled: false };
Button.argTypes = {
  variant: { options: ['primary', 'secondary', 'quiet', 'icon'], control: 'radio' },
};

export function IconButton() {
  const { t } = useTranslation();

  return (
    <D.ActionRow>
      <D.IconButton glyph="X" aria-label={t('ui.close')} />
      <D.IconButton glyph="Menu" aria-label={t('ui.menu')} />
      <D.IconButton glyph="Funnel" aria-label={t('ui.filters')} />
      <D.IconButton glyph="Pencil" aria-label={t('ui.edit')} />
      <D.IconButton glyph="ArchiveRestore" aria-label={t('ui.restore') + ' Spring Mist'} />
      <D.IconButton glyph="Trash2" disabled aria-label={t('ui.archive')} />
    </D.ActionRow>
  );
}

export function Link() {
  const { t } = useTranslation();
  return <D.Link href="#history">{t('ui.history')}</D.Link>;
}

export function Text() {
  const { t } = useTranslation();

  return (
    <D.ActionRow>
      {(['body', 'caption', 'muted', 'lead', 'error'] as const).map((tone) => (
        <D.Text tone={tone} key={tone}>
          {t('ui.notes')} · {tone}
        </D.Text>
      ))}
    </D.ActionRow>
  );
}

export function Heading() {
  const { t } = useTranslation();

  return (
    <>
      {(
        [
          'display',
          'page',
          'review',
          'phonePage',
          'empty',
          'card',
          'phoneCard',
          'sheet',
          'brand',
          'panel',
          'brewing',
        ] as const
      ).map((size) => (
        <D.Heading size={size} key={size}>
          {size === 'brand' ? 'Tea Taster' : t('ui.tastings') + ' · ' + size}
        </D.Heading>
      ))}
    </>
  );
}

export function Input() {
  const { t } = useTranslation();
  return <D.Input aria-label={t('ui.teaName')} defaultValue="Bao Zhong" />;
}

export function Select() {
  const { t } = useTranslation();

  return (
    <D.Select aria-label={t('ui.teaType')}>
      <option>{t('ui.allTypes')}</option>
      <option>Oolong</option>
    </D.Select>
  );
}

export function Textarea() {
  const { t } = useTranslation();
  return <D.Textarea placeholder={t('ui.notes')} aria-label={t('ui.notes')} />;
}

export function Checkbox() {
  const { t } = useTranslation();

  return (
    <D.ActionRow>
      <label>
        <D.Checkbox defaultChecked />
        {t('ui.track')}
      </label>
      <label>
        <D.Checkbox disabled />
        {t('ui.showArchive')}
      </label>
    </D.ActionRow>
  );
}

export function Avatar() {
  return <D.Avatar alt="Andrii" />;
}

export function Icon() {
  return <D.Icon>＋</D.Icon>;
}

export function Star() {
  return (
    <>
      <D.Star filled />
      <D.Star filled={false} />
    </>
  );
}

export function Divider() {
  return (
    <div>
      <D.Divider />
    </div>
  );
}

export function Surface() {
  return (
    <D.Surface>
      <Text />
    </D.Surface>
  );
}

export function Chip() {
  const { t } = useTranslation();

  return (
    <D.ActionRow>
      {(['live', 'history', 'review', 'filter'] as const).map((variant) => (
        <D.Chip
          key={variant}
          variant={variant}
          color={variant === 'filter' ? undefined : schema.children[0].color}
        >
          {t('aromas.berries')} · {variant}
        </D.Chip>
      ))}
    </D.ActionRow>
  );
}

export function CompactFields() {
  const { t } = useTranslation();

  return (
    <D.Panel>
      <D.Select density="compact" aria-label={t('ui.tea')}>
        <option>Spring Mist · Oolong · Cloud Ridge · 2026</option>
      </D.Select>
      <D.Input density="compact" aria-label={t('ui.temperature')} type="number" defaultValue="85" />
      <D.Textarea density="compact" aria-label={t('ui.notes')} disabled />
    </D.Panel>
  );
}
