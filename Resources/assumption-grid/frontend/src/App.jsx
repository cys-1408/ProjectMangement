import React, { useState } from 'react';
import { Box, Typography, Button, IconButton, Snackbar, Alert, Zoom, Menu, MenuItem, ThemeProvider, CssBaseline, createTheme } from '@mui/material';
import { DarkMode as DarkModeIcon, LightMode as LightModeIcon, Download as DownloadIcon } from '@mui/icons-material';
import AssumptionPage from './pages/AssumptionPage';
import { exportToWord, exportToExcel, exportToPDF } from './services/exportService';

const baseTheme = {
  typography: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", h5: { fontWeight: 700 }, h6: { fontWeight: 600 }, overline: { fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em' } },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, boxShadow: 'none', '&:hover': { boxShadow: 'none', transform: 'translateY(-1px)' } } } },
    MuiTableCell: { styleOverrides: { root: { padding: '6px 12px', borderBottom: '1px solid' } } },
    MuiTableHead: { styleOverrides: { root: { '& .MuiTableCell-head': { fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' } } } },
    MuiTextField: { styleOverrides: { root: { '& .MuiOutlinedInput-root': { fontSize: '0.8125rem' } } } },
    MuiCssBaseline: { styleOverrides: { body: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", minHeight: '100vh', overflowX: 'hidden' }, '::-webkit-scrollbar': { width: 8, height: 8 }, '::-webkit-scrollbar-thumb': { background: 'rgba(170, 150, 255, 0.10)', borderRadius: 4 }, '::-webkit-scrollbar-thumb:hover': { background: 'rgba(200, 195, 240, 0.60)' } } },
  },
};

const darkTheme = createTheme({ palette: { mode: 'dark', primary: { main: '#7c73ff', light: '#a060ff' }, secondary: { main: '#b8a5ff' }, background: { default: '#08080f', paper: 'rgba(120, 100, 255, 0.06)' }, divider: 'rgba(255,255,255,0.05)', text: { primary: '#fff', secondary: 'rgba(200,195,240,0.60)' }, error: { main: '#ff4760' }, success: { main: '#34d399' } }, ...baseTheme });
const lightTheme = createTheme({ palette: { mode: 'light', primary: { main: '#5b5aff', light: '#904cff' }, secondary: { main: '#5b5aff' }, background: { default: '#f5f5f7', paper: 'rgba(255,255,255,0.85)' }, divider: 'rgba(0,0,0,0.08)', text: { primary: '#1d1d1f', secondary: 'rgba(0,0,0,0.50)' }, error: { main: '#dc3545' }, success: { main: '#10b981' } }, ...baseTheme });

function App() {
  const params = new URLSearchParams(window.location.search);
  const projectName = params.get('projectName') || null;
  const version = params.get('version') || null;
  const [themeType, setThemeType] = useState(() => { try { return localStorage.getItem('rg-theme') || 'dark'; } catch { return 'dark'; } });
  const [exportAnchor, setExportAnchor] = useState(null);
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  const showToast = (msg, severity = 'success') => setToast({ open: true, msg, severity });

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeType);
    try { localStorage.setItem('rg-theme', themeType); } catch {}
  }, [themeType]);

  const toggleTheme = () => setThemeType(t => t === 'dark' ? 'light' : 'dark');

  return (
    <ThemeProvider theme={themeType === 'light' ? lightTheme : darkTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
        <Box sx={{ bgcolor: 'rgba(120,100,255,0.06)', backdropFilter: 'blur(40px)', borderBottom: 1, borderColor: 'divider', px: 3, position: 'sticky', top: 0, zIndex: 100 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
            <Box sx={{ overflow: 'hidden', minWidth: 0 }}>
              <Typography variant="h5" sx={{ background: themeType === 'light' ? 'linear-gradient(180deg, #1d1d1f, rgba(91,90,255,0.80))' : 'linear-gradient(180deg, #fff, rgba(200,195,240,0.60))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1.2 }}>Assumption Grid</Typography>
              {projectName && <Typography variant="caption" color="text.secondary" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{projectName} · {version || 'Unnamed'}</Typography>}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Button size="small" variant="contained" color="primary" startIcon={<DownloadIcon />} onClick={(e) => setExportAnchor(e.currentTarget)}>Export</Button>
              <IconButton size="small" onClick={toggleTheme} sx={{ border: 1, borderColor: 'divider' }}>
                {themeType === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
              </IconButton>
            </Box>
          </Box>
        </Box>
        <Box sx={{ flex: 1, p: 3 }}>
          <AssumptionPage projectName={projectName} version={version} />
          {projectName && <Box sx={{ mt: 4, textAlign: 'center' }}><Button variant="contained" color="primary" href="http://localhost:3080/dashboard">← Go to Dashboard</Button></Box>}
        </Box>
        <Menu anchorEl={exportAnchor} open={Boolean(exportAnchor)} onClose={() => setExportAnchor(null)}>
          <MenuItem onClick={async () => { setExportAnchor(null); showToast('Exporting…'); try { await exportToWord(projectName, version); showToast('Export complete!'); } catch { showToast('Export failed', 'error'); } }}><Typography variant="body2">📄 Word</Typography></MenuItem>
          <MenuItem onClick={async () => { setExportAnchor(null); showToast('Exporting…'); try { await exportToExcel(projectName, version); showToast('Export complete!'); } catch { showToast('Export failed', 'error'); } }}><Typography variant="body2">📊 Excel</Typography></MenuItem>
          <MenuItem onClick={async () => { setExportAnchor(null); showToast('Exporting…'); try { await exportToPDF(projectName, version); showToast('Export complete!'); } catch { showToast('Export failed', 'error'); } }}><Typography variant="body2">📕 PDF</Typography></MenuItem>
        </Menu>
        <Snackbar open={toast.open} autoHideDuration={2500} onClose={() => setToast(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} TransitionComponent={Zoom}>
          <Alert severity={toast.severity} variant="filled" sx={{ fontWeight: 600 }}>{toast.msg}</Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  );
}
export default App;
