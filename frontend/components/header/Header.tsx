import { useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import Drawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import { useSession } from '../session';
import { useDraft } from '../Drafts';
import LoginControls from './auth/LoginControls';
import LangControls from './LangControls';

export default function Header() {
  const { t } = useTranslation(),
    { user, failed } = useSession(),
    { ready, start } = useDraft(),
    router = useRouter();
  const [open, set] = useState(false);
  const link = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={router.pathname === href ? 'page' : undefined}
      onClick={() => set(false)}
    >
      {label}
    </Link>
  );
  return (
    <header className="bar">
      <button
        className="btn square"
        aria-expanded={open}
        aria-label={t('ui.menu')}
        onClick={() => set(true)}
      >
        <MenuIcon fontSize="small" />
      </button>
      <Link className="brand" href="/">
        Tea Taster
      </Link>
      <LangControls />
      <LoginControls className="profile" />
      <Drawer
        open={open}
        onClose={() => set(false)}
        slotProps={{
          paper: { className: 'drawer' },
          backdrop: { sx: { backgroundColor: 'rgba(43,36,29,.4)' } },
        }}
      >
        <nav aria-label={t('ui.menu')}>
          <div className="bar">
            <button
              autoFocus
              className="btn square"
              aria-label={t('ui.close')}
              onClick={() => set(false)}
            >
              ×
            </button>
            <span className="brand">Tea Taster</span>
          </div>
          {link('/', t(user ? 'ui.tastings' : 'ui.home'))}
          {user && !failed ? (
            <>
              <small>{t('ui.library')}</small>
              {link('/collection', t('ui.myTeas'))}
              {link('/trash', t('ui.trash'))}
            </>
          ) : (
            user === null &&
            !failed && (
              <button
                disabled={!ready}
                onClick={() => {
                  set(false);
                  start();
                }}
              >
                {t('degustation.start-degustation')}
              </button>
            )
          )}
        </nav>
      </Drawer>
    </header>
  );
}
