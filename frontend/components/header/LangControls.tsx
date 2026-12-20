import { MenuTrigger, LanguageIcon, Tooltip, MenuItem } from '../../design-system/overlays';
import { Menu } from '../../design-system';
import { languages, selectLanguage } from '../../i18n/i18n';
import React from 'react';
import { useTranslation } from 'react-i18next';

const LangControls: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const openMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const closeMenu = () => {
    setAnchorEl(null);
  };

  const getChangeLanguage = (language: (typeof languages)[number]) => () => {
    closeMenu();
    selectLanguage(language);
  };

  const languageOptions = languages.map((lang) => (
    <MenuItem selected={lang === i18n.language} key={lang} onClick={getChangeLanguage(lang)}>
      {lang.toUpperCase()}
    </MenuItem>
  ));

  return (
    <>
      <Tooltip title={t('navbar.change-language') as string}>
        <MenuTrigger
          size="small"
          aria-label={t('navbar.change-language')}
          color="inherit"
          onClick={openMenu}
        >
          <LanguageIcon fontSize="small" />
        </MenuTrigger>
      </Tooltip>
      <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={closeMenu}
        MenuListProps={{
          'aria-label': t('navbar.change-language'),
        }}
      >
        {languageOptions}
      </Menu>
    </>
  );
};

export default LangControls;
