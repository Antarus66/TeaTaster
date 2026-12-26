import React, { type ReactNode } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';

import { tokens } from '@/design-system/tokens';

const { color, font, type, lineHeight, weight, state, radius } = tokens;
const heading = { fontFamily: font.heading, fontWeight: weight.heading };

const body = {
  fontFamily: font.body,
  fontSize: type.body,
  lineHeight: lineHeight.body,
};

export const theme = createTheme({
  palette: {
    primary: { main: color.green, contrastText: color.onGreen },
    error: { main: color.error },
    text: { primary: color.ink, secondary: color.muted },
    background: { default: color.paper, paper: color.panel },
    divider: color.rule,
    action: { disabledOpacity: state.disabled, selected: color.tint },
  },
  typography: {
    fontFamily: font.body,
    body1: body,
    body2: { ...body, fontSize: type.caption },
    h1: { ...heading, fontSize: type.page },
    h2: { ...heading, fontSize: type.panel },
    button: { ...body, textTransform: 'none' },
  },
  shape: { borderRadius: parseFloat(radius.control) },
  components: {
    MuiBackdrop: {
      styleOverrides: {
        root: {
          '&:not(.MuiBackdrop-invisible)': { backgroundColor: color.scrim },
        },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          '&.Mui-focusVisible': {
            outline: state.focusWidth + ' solid ' + color.focus,
            outlineOffset: state.focusOffset,
          },
          '&.Mui-disabled': { opacity: state.disabled },
        },
      },
    },
    MuiMenuItem: { styleOverrides: { root: body } },
    MuiDialogTitle: {
      styleOverrides: { root: { ...heading, fontSize: type.sheet } },
    },
    MuiDialogContent: { styleOverrides: { root: body } },
    MuiPopover: {
      styleOverrides: {
        paper: { boxShadow: state.shadow, borderRadius: radius.panel },
      },
    },
  },
});

export function TeaThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
