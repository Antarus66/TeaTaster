import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ArchiveButton,
  ArchiveDrawer,
  Button,
  FlavorChip,
  Heading,
  IconButton,
  NavigationItem,
  ReadingLine,
  RestoreButton,
  ReviewRow,
  TeaRow,
} from '@/design-system';

import navigation from '@/design-system/styles/layout/navigation.module.css';
import { choices } from '@stories/review/springMist';

function Archive({
  collection = false,
  state = 'rows',
}: {
  collection?: boolean;
  state?: 'rows' | 'loading' | 'failure' | 'empty';
}) {
  const { t } = useTranslation();
  const [open, set] = useState(false);
  const [restored, restore] = useState<number[]>([]);
  const [retry, reset] = useState(false);

  const openBin = () => set(true);

  const closeBin = () => set(false);

  const resetBin = () => reset(true);

  const rows =
    state === 'loading' ? (
      t('ui.loading')
    ) : state === 'failure' && !retry ? (
      <div role="alert">
        {t('ui.fetchError')} <Button onClick={resetBin}>{t('ui.retry')}</Button>
      </div>
    ) : state === 'empty' || restored.length === 24 ? (
      t('ui.empty')
    ) : (
      Array.from({ length: 24 }, (_, i) => {
        const name = 'Spring Mist ' + (i + 1);

        const restoreItem = () => restore([...restored, i]);

        return restored.includes(i) ? null : (
          <TeaRow key={i} name={name} details="Oolong · Cloud Ridge">
            <RestoreButton label={t('ui.restore') + ' ' + name} onRestore={restoreItem} />
          </TeaRow>
        );
      })
    );

  return (
    <>
      <Heading level={1} size="page">
        {t(collection ? 'ui.myTeas' : 'ui.tastings')}
      </Heading>
      <ArchiveButton
        label={t(collection ? 'ui.showArchive' : 'ui.viewTrash')}
        open={open}
        onOpen={openBin}
      />
      <ArchiveDrawer
        title={t(collection ? 'ui.archivedTeas' : 'ui.deletedTastings')}
        open={open}
        closeLabel={t('ui.close')}
        onClose={closeBin}
      >
        {rows}
      </ArchiveDrawer>
    </>
  );
}

const meta = { title: 'Organisms/Review controls', component: Archive } satisfies Meta<
  typeof Archive
>;

export default meta;
type Story = StoryObj<typeof meta>;
export const ArchiveButtonAndDrawer: Story = {};
export const Collection: Story = { args: { collection: true } };
export const Loading: Story = { args: { state: 'loading' } };
export const Failure: Story = { args: { state: 'failure' } };
export const Empty: Story = { args: { state: 'empty' } };

export function Navigation() {
  const { t } = useTranslation();
  return <NavigationItem icon="Leaf" label={t('ui.myTeas')} />;
}

export function Tea() {
  const { t } = useTranslation();

  return (
    <TeaRow name="Spring Mist · High Mountain Golden Oolong" details="Oolong · Cloud Ridge">
      <IconButton
        glyph="Pencil"
        aria-label={t('ui.edit') + ' Spring Mist · High Mountain Golden Oolong'}
      />
    </TeaRow>
  );
}

export const Centered: Story = { render: () => <Rows centered /> };

export function Infusions() {
  return <Rows />;
}

function Rows({ centered = false }: { centered?: boolean }) {
  const { t, i18n } = useTranslation();
  const [selected, pick] = useState(0);

  const reviewRows = [0, 1, 3].map((n) => {
    const chooseRow = () => pick(n);

    return (
      <ReviewRow
        centered={centered}
        key={n}
        label={n ? t('ui.infusion', { number: n }) : t('ui.allInfusions')}
        active={selected === n}
        onSelect={chooseRow}
      >
        {n > 0 && (
          <>
            <FlavorChip
              variant="review"
              label={
                i18n.language === 'cs'
                  ? choices[0].cs
                  : i18n.language === 'ua'
                    ? choices[0].ua
                    : choices[0].en
              }
              color={choices[0].color}
            />
            <ReadingLine
              fields={
                n === 1
                  ? [{ key: 'temperature', label: t('ui.temperature'), value: 90, unit: '°C' }]
                  : []
              }
            />
          </>
        )}
      </ReviewRow>
    );
  });

  return <>{reviewRows}</>;
}

export function MemberNavigation() {
  const { t } = useTranslation();
  const account = t('memberAccount.title');
  return (
    <div className={navigation.drawer}>
      <nav aria-label={t('ui.menu')}>
        <a href="#history">
          <NavigationItem icon="History" label={t('ui.tastings')} />
        </a>
        <a href="#teas">
          <NavigationItem icon="Leaf" label={t('ui.myTeas')} />
        </a>
        <a href="#account" aria-current="page">
          <NavigationItem memberName="čaj" label={account} />
        </a>
        <a href="#missing">
          <NavigationItem memberName={null} label={account} />
        </a>
      </nav>
    </div>
  );
}
