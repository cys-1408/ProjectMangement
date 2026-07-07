import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, createTheme, Box, CircularProgress, Typography } from '@mui/material';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import PMDashboard from './pages/PMDashboard';

const baseTheme = {
  typography: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, borderRadius: 8, boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
        containedPrimary: { background: 'linear-gradient(135deg, #7c73ff 0%, #a060ff 100%)', '&:hover': { background: 'linear-gradient(135deg, #6b62ee 0%, #8f4fee 100%)' } },
      }
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTextField: { styleOverrides: { root: { '& .MuiOutlinedInput-root': { fontSize: '0.875rem' } } } },
    MuiTableHead: { styleOverrides: { root: { '& .MuiTableCell-head': { fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' } } } },
    MuiTableCell: { styleOverrides: { root: { padding: '10px 14px', borderBottom: '1px solid' } } },
    MuiDialog: { styleOverrides: { paper: { backgroundImage: 'none' } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiCssBaseline: {
      styleOverrides: {
        body: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", minHeight: '100vh', overflowX: 'hidden' },
        '::-webkit-scrollbar': { width: 6, height: 6 },
        '::-webkit-scrollbar-thumb': { background: 'rgba(120,112,255,0.18)', borderRadius: 3 },
        '::-webkit-scrollbar-thumb:hover': { background: 'rgba(120,112,255,0.35)' },
      },
    },
  },
};

const darkTheme = createTheme({
  palette: { mode: 'dark', primary: { main: '#7c73ff' }, secondary: { main: '#b8a5ff' }, background: { default: '#08080f', paper: '#111120' }, divider: 'rgba(255,255,255,0.07)', text: { primary: '#f1f5f9', secondary: 'rgba(200,195,240,0.60)', disabled: 'rgba(200,195,240,0.28)' }, error: { main: '#ff4760' }, success: { main: '#34d399' }, action: { hover: 'rgba(120,100,255,0.06)', selected: 'rgba(120,100,255,0.12)' } },
  ...baseTheme,
});

const lightTheme = createTheme({
  palette: { mode: 'light', primary: { main: '#5b5aff' }, secondary: { main: '#5b5aff' }, background: { default: '#f0f2f5', paper: '#ffffff' }, divider: 'rgba(0,0,0,0.09)', text: { primary: '#111827', secondary: '#4b5563', disabled: '#9ca3af' }, error: { main: '#dc2626' }, success: { main: '#16a34a' }, action: { hover: 'rgba(0,0,0,0.04)', selected: 'rgba(91,90,255,0.08)' } },
  ...baseTheme,
});

function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: 2 }}>
        <CircularProgress sx={{ color: 'primary.main' }} />
        <Typography variant="body2" color="text.secondary">Loading…</Typography>
      </Box>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requiredRole && user?.role !== requiredRole) return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
}

export default function App() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [themeMode, setThemeMode] = useState(() => {
    try { return localStorage.getItem('pms-theme') || 'dark'; } catch { return 'dark'; }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    try { localStorage.setItem('pms-theme', themeMode); } catch {}
  }, [themeMode]);

  const toggleTheme = () => setThemeMode(prev => prev === 'dark' ? 'light' : 'dark');
  const theme = useMemo(() => themeMode === 'dark' ? darkTheme : lightTheme, [themeMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
        <Navbar themeMode={themeMode} toggleTheme={toggleTheme} />
        <Box sx={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute requiredRole="project_manager"><PMDashboard /></ProtectedRoute>} />
            <Route path="*" element={
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '40vh', gap: 2 }}>
                <Typography variant="h2" sx={{ color: 'primary.main', fontWeight: 700 }}>404</Typography>
                <Typography color="text.secondary">Page not found</Typography>
              </Box>
            } />
          </Routes>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
