// ── Shared Theme Configuration for all Grid Apps ──
// Import this file to get consistent theming across all grids.

export const baseTheme = {
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h5: { fontWeight: 700 },
    overline: { fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none', transform: 'translateY(-1px)' },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { padding: '6px 12px', borderBottom: '1px solid' },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontSize: '0.625rem',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': { fontSize: '0.8125rem' },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
          minHeight: '100vh',
          overflowX: 'hidden',
        },
        '::-webkit-scrollbar': { width: 8, height: 8 },
        '::-webkit-scrollbar-thumb': {
          background: 'rgba(170, 150, 255, 0.10)',
          borderRadius: 4,
        },
        '::-webkit-scrollbar-thumb:hover': {
          background: 'rgba(200, 195, 240, 0.60)',
        },
      },
    },
  },
};

export const darkThemeOverrides = {
  palette: {
    mode: 'dark',
    primary: { main: '#7c73ff' },
    secondary: { main: '#b8a5ff' },
    background: { default: '#08080f', paper: 'rgba(120, 100, 255, 0.06)' },
    divider: 'rgba(255,255,255,0.05)',
    text: { primary: '#fff', secondary: 'rgba(200,195,240,0.60)' },
    error: { main: '#ff4760' },
    success: { main: '#34d399' },
  },
};

export const lightThemeOverrides = {
  palette: {
    mode: 'light',
    primary: { main: '#5b5aff' },
    secondary: { main: '#5b5aff' },
    background: { default: '#f5f5f7', paper: 'rgba(255,255,255,0.85)' },
    divider: 'rgba(0,0,0,0.08)',
    text: { primary: '#1d1d1f', secondary: 'rgba(0,0,0,0.50)' },
    error: { main: '#dc3545' },
    success: { main: '#10b981' },
  },
};

/**
 * Get title gradient based on theme mode
 * @param {string} themeType - 'light' or 'dark'
 * @returns {string} CSS gradient value
 */
export const titleGradient = (themeType) =>
  themeType === 'light'
    ? 'linear-gradient(180deg, #1d1d1f, rgba(91,90,255,0.80))'
    : 'linear-gradient(180deg, #fff, rgba(200,195,240,0.60))';

/**
 * Get overline gradient (always the purple accent gradient)
 */
export const overlineGradient =
  'linear-gradient(135deg, #7c73ff 0%, #a060ff 50%, #c070ff 100%)';

/**
 * Theme toggle hook — returns [themeType, setThemeType, toggleTheme]
 * Call once in each App component.
 */
import { useState, useEffect } from 'react';

export function useTheme() {
  const [themeType, setThemeType] = useState(() => {
    try { return localStorage.getItem('rg-theme') || 'dark'; }
    catch { return 'dark'; }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeType);
    try { localStorage.setItem('rg-theme', themeType); } catch {}
  }, [themeType]);

  const toggleTheme = () => setThemeType(t => (t === 'dark' ? 'light' : 'dark'));

  return { themeType, setThemeType, toggleTheme };
}
