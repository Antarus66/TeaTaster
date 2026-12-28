import { publicIdentity } from '@/shared/constants';
// Keep this interactive launch study available alongside the production stories.
import { useState, type ChangeEvent, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Button,
  Checkbox,
  Dialog,
  Heading,
  IconButton,
  Landscape,
  NavigationItem,
  Text,
} from '@/design-system';
import { Drawer } from '@/design-system/overlays';
import { languageFor } from '@/shared/i18n/format';
import nav from '@/design-system/styles/layout/navigation.module.css';
import { copy } from '@stories/LaunchPrototype/words';
import s from '@stories/LaunchPrototype/review.module.css';

function Preview({ variant }: { variant: 'A' }) {
  const { t, i18n } = useTranslation();
  const w = copy[languageFor(i18n.language).key];
  const [drawer, open] = useState(false);
  const [documentIndex, read] = useState<number | null>(null);
  const [guest, signOut] = useState(false);
  const [agreed, agree] = useState(false);
  const [ready, prepare] = useState(false);
  const [confirm, ask] = useState(false);

  const openMenu = () => open(true);
  const closeMenu = () => open(false);
  const selectPage = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    closeMenu();
  };
  const prepareExport = () => prepare(true);
  const requestDeletion = () => ask(true);
  const closeDialog = () => {
    ask(false);
    read(null);
  };
  const changeAgreement = (event: ChangeEvent<HTMLInputElement>) =>
    agree(event.currentTarget.checked);
  const join = () => signOut(false);
  const reset = () => {
    signOut(true);
    agree(false);
    prepare(false);
    ask(false);
  };
  const details = [
    [w.name, 'Alex Novak'],
    [w.email, 'alex@example.invalid'],
    [w.login, 'GitHub'],
    [w.accepted, 'v1.0 · ' + w.date],
  ].map(([key, value]) => (
    <div key={key}>
      <dt>{key}</dt>
      <dd>{value}</dd>
    </div>
  ));
  const contact = (
    <p>
      {w.rights} · <strong>privacy@example.invalid</strong>
    </p>
  );
  const account = (
    <>
      <section>
        <Heading size="card">{w.profile}</Heading>
        <dl>{details}</dl>
      </section>
      <section>
        <Heading size="card">{w.data}</Heading>
        <div>
          <p>{w.hint}</p>
          <Button data-action="export" onClick={prepareExport}>
            {w.export}
          </Button>{' '}
          {ready && <span role="status">{w.done}</span>}
          {contact}
        </div>
      </section>
      <section>
        <Heading size="card">{w.danger}</Heading>
        <div>
          <p>{w.warning}</p>
          <Button data-action="delete" className={s.danger} onClick={requestDeletion}>
            {w.danger}
          </Button>
        </div>
      </section>
    </>
  );
  const links = w.links.map((label, i) => {
    const showDocument = () => read(i);
    return (
      <Button data-doc={i} variant="quiet" key={label} onClick={showDocument}>
        {label}
      </Button>
    );
  });
  const legal = <div className={s.links}>{links}</div>;
  const registration = (
    <section>
      <p>{w.info}</p>
      {legal}
      <label className={s.choice}>
        <Checkbox checked={agreed} onChange={changeAgreement} />
        {w.agree}
      </label>
      <Button variant="primary" data-action="join" disabled={!agreed} onClick={join}>
        {w.join}
      </Button>
    </section>
  );
  const menu = (
    <IconButton
      glyph="Menu"
      aria-expanded={drawer}
      aria-label={t('ui.menu')}
      data-action="menu"
      onClick={openMenu}
    />
  );
  const navigation = (
    <Drawer
      open={drawer}
      onClose={closeMenu}
      slotProps={{
        paper: { className: nav.drawer },
        backdrop: { sx: { backgroundColor: 'var(--tt-color-scrim)' } },
      }}
    >
      <nav aria-label={t('ui.menu')}>
        <div className={nav.bar}>
          <IconButton glyph="X" aria-label={t('ui.close')} onClick={closeMenu} />
          <span className={nav.brand}>{publicIdentity.displayName}</span>
        </div>
        {!guest && (
          <>
            <a href="#history" onClick={selectPage}>
              <NavigationItem icon="History" label={t('ui.tastings')} />
            </a>
            <a href="#teas" onClick={selectPage}>
              <NavigationItem icon="Leaf" label={t('ui.myTeas')} />
            </a>
            <a href="#account" aria-current="page" data-action="account" onClick={selectPage}>
              <span className={s.person}>A</span>
              {w.title}
            </a>
          </>
        )}
        <Button variant="quiet" onClick={closeMenu}>
          {t('ui.localDrafts')}
        </Button>
        {legal}
      </nav>
    </Drawer>
  );

  return (
    <div className={s.frame}>
      <header className={nav.bar}>
        {menu}
        <span className={nav.brand}>{publicIdentity.displayName}</span>
        {!guest && (
          <Button variant="quiet" data-action="leave" onClick={reset}>
            {w.leave}
          </Button>
        )}
      </header>
      {navigation}
      <main className={s.main} data-mode={guest ? 'join' : variant}>
        <div className={s.hero}>
          <Heading level={1}>{guest ? w.join : w.title}</Heading>
          <div>
            <Landscape scene="terraces" />
          </div>
        </div>
        {guest ? registration : account}
      </main>
      <footer className={s.footer}>
        {legal}
        <Text tone="muted">© 2026 Alex Novak</Text>
      </footer>
      <Dialog
        open={confirm || documentIndex !== null}
        aria-labelledby="modal-heading"
        onClose={closeDialog}
        maxWidth="xs"
      >
        <div className={s.sheet}>
          {confirm ? (
            <>
              <Heading id="modal-heading" size="card">
                {w.danger}
              </Heading>
              <p>{w.warning}</p>
              <div className={s.row}>
                <Button data-action="cancel" onClick={closeDialog}>
                  {w.cancel}
                </Button>
                <Button className={s.danger} onClick={reset}>
                  {w.confirm}
                </Button>
              </div>
            </>
          ) : (
            documentIndex !== null && (
              <>
                <Heading id="modal-heading" size="card">
                  {w.links[documentIndex]}
                </Heading>
                <Text tone="muted">v1.0 · {w.date}</Text>
                <p>{w.summary[documentIndex]}</p>
                {contact}
                <Button onClick={closeDialog}>{t('ui.close')}</Button>
              </>
            )
          )}
        </div>
      </Dialog>
    </div>
  );
}
const meta = {
  title: 'Pages/Prototypes/Launch',
  component: Preview,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const A: Story = { name: 'A · One page', args: { variant: 'A' } };
