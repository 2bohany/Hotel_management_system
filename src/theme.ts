/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createTheme, type Theme } from '@mui/material/styles';

// Mirrors the CSS custom properties in index.css so MUI components sit
// visually consistent with the rest of the (Tailwind-based) app.
export function createAppTheme(mode: 'dark' | 'light'): Theme {
  return createTheme({
    direction: 'rtl',
    palette: {
      mode,
      primary: { main: '#6366f1' },
      success: { main: '#10b981' },
      warning: { main: '#f59e0b' },
      error: { main: '#f43f5e' },
      background: {
        default: mode === 'dark' ? '#0F1115' : '#F3F4F6',
        paper: mode === 'dark' ? '#1A1D23' : '#FFFFFF',
      },
    },
    typography: {
      fontFamily: 'inherit',
    },
    shape: {
      borderRadius: 8,
    },
  });
}
