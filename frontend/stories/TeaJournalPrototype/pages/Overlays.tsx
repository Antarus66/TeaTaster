import { publicIdentity } from '@/shared/constants';
import { useId, useState, type MouseEvent } from 'react';
import * as D from '@/design-system';
import * as O from '@/design-system/overlays';
import { Seal } from '@stories/DesignStudyPrototype/Artwork';
import { labels, type Props } from '@stories/TeaJournalPrototype/copy';
import s from '@stories/TeaJournalPrototype/journal.module.css';

export function Overlays({ example, edition }: Props) {
  const { t, lang, words } = example;
  const copy = labels[lang];
  const [overlay, setOverlay] = useState('');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState(true);
  const [failed, setFailed] = useState(true);
  const id = useId();
  const openMenu = (e: MouseEvent<HTMLElement>) => setAnchor(e.currentTarget);
  const closeMenu = () => setAnchor(null);
  const close = () => setOverlay('');
  const sign = () => setOverlay('sign');
  const confirm = () => setOverlay('confirm');
  const drawer = () => setOverlay('drawer');
  const clear = () => {
    setDraft(false);
    close();
  };
  const retry = () => setFailed(false);
  const restore = () => setDraft(true);
  const provider = (name: string) => t('ui.provider', { provider: name });
  const preview = (name: D.SignInProvider) => {
    setMessage(copy.preview + ' · ' + name);
    close();
  };
  const library = () => {
    closeMenu();
    setMessage(copy.preview + ' · ' + t('ui.myTeas'));
  };
  const history = () => {
    closeMenu();
    setMessage(copy.preview + ' · ' + t('ui.history'));
  };
  const actions = <D.ProviderActions label={provider} onSelect={preview} />;
  const sample = (
    <div className={s.stack}>
      <D.Heading>{t('ui.localDrafts')}</D.Heading>
      {draft ? (
        <>
          <D.Text>
            {words.tea} · {t('ui.draftAvailable')}
          </D.Text>
          <D.Button onClick={confirm}>{t('ui.clearDraft')}</D.Button>
        </>
      ) : (
        <D.EmptyState
          title={t('ui.noDraft')}
          actions={<D.Button onClick={restore}>{t('ui.restore')}</D.Button>}
        />
      )}
    </div>
  );
  return (
    <main className={s.columns}>
      <div className={s.stack}>
        <section className={s.section}>
          <div className={s.row}>
            <div className={s.inline}>
              <O.Tooltip title={t('ui.menu')}>
                <O.MenuTrigger
                  aria-label={t('ui.menu')}
                  aria-haspopup="menu"
                  aria-expanded={Boolean(anchor)}
                  onClick={openMenu}
                >
                  <O.MenuIcon />
                </O.MenuTrigger>
              </O.Tooltip>
              <D.Heading>{publicIdentity.displayName}</D.Heading>
            </div>
            <div className={s.inline}>
              <O.Tooltip title={t('navbar.change-language')}>
                <O.LanguageIcon aria-hidden="true" />
              </O.Tooltip>
              <O.ProfileAvatar aria-label="Lin">L</O.ProfileAvatar>
            </div>
          </div>
          <D.Menu anchorEl={anchor} open={Boolean(anchor)} onClose={closeMenu}>
            <O.MenuItem onClick={library}>
              <D.NavigationItem icon="Leaf" label={t('ui.myTeas')} />
            </O.MenuItem>
            <O.MenuItem onClick={history}>
              <D.NavigationItem icon="History" label={t('ui.history')} />
            </O.MenuItem>
          </D.Menu>
          <div className={s.inline}>
            <D.Button variant="primary" onClick={sign}>
              {copy.sign}
            </D.Button>
            <D.Button onClick={drawer}>{copy.draw}</D.Button>
          </div>
          {message && <D.Text role="status">{message}</D.Text>}
        </section>
        <section className={s.section}>{sample}</section>
        <section className={s.section}>
          <D.Heading>{copy.alert}</D.Heading>
          {failed ? (
            <D.Alert>
              {t('ui.fetchError')} <D.Button onClick={retry}>{t('ui.retry')}</D.Button>
            </D.Alert>
          ) : (
            <D.Text role="status">{words.example}</D.Text>
          )}
        </section>
      </div>
      <D.Surface className={s.login}>
        <Seal />
        <D.Heading size="page">{t('ui.keep')}</D.Heading>
        <D.Text tone="muted">{t('ui.signInHistory')}</D.Text>
        {actions}
        <D.Landscape scene="plum" />
      </D.Surface>
      <D.PaperDialog
        title={t('ui.keep')}
        description={t('ui.signInHistory')}
        open={overlay === 'sign'}
        closeLabel={t('ui.close')}
        onClose={close}
        decoration={edition !== 'botanical' && <D.Landscape scene="plum" />}
      >
        {actions}
      </D.PaperDialog>
      <D.Dialog open={overlay === 'confirm'} onClose={close} aria-labelledby={id}>
        <O.DialogTitle id={id}>{t('ui.deleteDraft')}</O.DialogTitle>
        <O.DialogContent>{t('ui.confirmClear')}</O.DialogContent>
        <O.DialogActions>
          <D.Button variant="quiet" onClick={close}>
            {t('ui.cancel')}
          </D.Button>
          <D.Button variant="primary" onClick={clear}>
            {t('ui.deleteDraft')}
          </D.Button>
        </O.DialogActions>
      </D.Dialog>
      <O.Drawer
        open={overlay === 'drawer'}
        onClose={close}
        anchor="right"
        slotProps={{
          paper: { role: 'dialog', 'aria-modal': true, 'aria-label': t('ui.localDrafts') },
        }}
      >
        <div className={s.drawer}>
          <D.IconButton glyph="X" aria-label={t('ui.close')} onClick={close} />
          {sample}
          <D.Landscape scene="pagoda" />
        </div>
      </O.Drawer>
    </main>
  );
}
