import { useTranslation } from 'react-i18next';
import { useSession } from '../session';
import { AppBar, IconButton, Toolbar, Typography } from '@mui/material';
import GrassIcon from '@mui/icons-material/Grass';
import Link from 'next/link';
import LoginControls from './auth/LoginControls';
import LangControls from './LangControls';
import styles from './Header.module.css';

const Header = () => {
  const { t } = useTranslation();
  const { user } = useSession();
  return (
    <AppBar position="fixed" color="transparent" elevation={0} sx={{ color: 'text.primary' }}>
      <Toolbar>
        <Link href="/">
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label={t('ui.home')}
            sx={{ mr: 2 }}
          >
            <GrassIcon />
          </IconButton>
        </Link>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontSize: { xs: 15, sm: 20 } }}>
          Tea Taster
        </Typography>
        {user && <Link href="/collection">{t('ui.myTeas')}</Link>}
        <LangControls />
        <LoginControls className={styles.loginControls} />
      </Toolbar>
    </AppBar>
  );
};

export default Header;
