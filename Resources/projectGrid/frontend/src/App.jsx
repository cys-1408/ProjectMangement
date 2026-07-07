import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, AppBar, Toolbar, Typography, Button, IconButton, TextField, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Snackbar, Alert, Chip,
  Menu, MenuItem, Divider, Dialog, DialogTitle, DialogContent, DialogActions,
  Tooltip, Fade, Zoom, CircularProgress, ThemeProvider, CssBaseline, createTheme
} from '@mui/material';
import {
  Add as AddIcon, DarkMode as DarkModeIcon, LightMode as LightModeIcon,
  MoreVert as MoreVertIcon, Delete as DeleteIcon, ContentCopy as CopyIcon,
  OpenInNew as OpenInNewIcon, ExpandMore as ExpandMoreIcon,
  ChevronRight as ChevronRightIcon, FileDownload as DownloadIcon,
  QuestionAnswer as QuestionAnswerIcon, PlaylistAddCheck as AnswerIcon,
  Edit as EditIcon, Close as CloseIcon
} from '@mui/icons-material';
import {
  fetchProjects, createProject, insertProject, updateCell, deleteProject,
  addVersion, deleteVersion, updateVersion, copyVersion
} from './api';
import {
  createQuestionnaire, QUESTIONNAIRE_URL, fetchQuestionnaireStatusAll
} from './questionnaireApi';
import { exportToWord, exportToExcel, exportToPDF } from './exportService';

const GRID_LINKS = [
  { name: 'Technical Stack', url: 'http://localhost:5173', desc: 'Manage technical stack items', icon: 'TS' },
  { name: 'Queries & Responses', url: 'http://localhost:5174', desc: 'Manage queries and responses', icon: 'Q&R' },
  { name: 'Resource Grid', url: 'http://localhost:3001', desc: 'Manage resource allocation', icon: 'RG' },
  { name: 'Assumptions', url: 'http://localhost:5175', desc: 'Manage project assumptions', icon: 'AG' },
  { name: 'Dependencies', url: 'http://localhost:3002', desc: 'Manage project dependencies', icon: 'DG' },
  { name: 'Features Grid', url: 'http://localhost:3003', desc: 'Manage project features', icon: 'FG' },
  { name: 'Streams Grid', url: 'http://localhost:3004', desc: 'Manage stream allocation', icon: 'SG' },
  { name: 'Out of Scope', url: 'http://localhost:3005', desc: 'Manage out of scope items', icon: 'OS' },
  { name: 'Milestones', url: 'http://localhost:3006', desc: 'Manage project milestones', icon: 'MS' },
  { name: 'Project Schedule', url: 'http://localhost:3007', desc: 'Manage project schedules', icon: 'PS' },
];

const baseTheme = {
  typography: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", h4: { fontWeight: 700, letterSpacing: '-0.02em' }, h5: { fontWeight: 600 }, overline: { fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em' } },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 }, contained: { boxShadow: 'none', '&:hover': { boxShadow: 'none', transform: 'translateY(-1px)' } } } },
    MuiTextField: { styleOverrides: { root: { '& .MuiOutlinedInput-root': { fontSize: '0.8125rem' } } } },
    MuiTableHead: { styleOverrides: { root: { '& .MuiTableCell-head': { fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' } } } },
    MuiTableCell: { styleOverrides: { root: { padding: '8px 12px', borderBottom: '1px solid' } } },
    MuiCssBaseline: { styleOverrides: { body: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", minHeight: '100vh', overflowX: 'hidden' }, '::-webkit-scrollbar': { width: 8, height: 8 }, '::-webkit-scrollbar-track': { background: 'transparent' }, '::-webkit-scrollbar-thumb': { background: 'rgba(170, 150, 255, 0.10)', borderRadius: 4 }, '::-webkit-scrollbar-thumb:hover': { background: 'rgba(200, 195, 240, 0.60)' } } },
  },
};

const darkTheme = createTheme({
  palette: { mode: 'dark', primary: { main: '#7c73ff', light: '#a060ff' }, secondary: { main: '#b8a5ff' }, background: { default: '#08080f', paper: 'rgba(120, 100, 255, 0.06)' }, divider: 'rgba(255,255,255,0.05)', text: { primary: '#fff', secondary: 'rgba(200,195,240,0.60)' }, error: { main: '#ff4760' }, success: { main: '#34d399' } }, ...baseTheme,
});

const lightTheme = createTheme({
  palette: { mode: 'light', primary: { main: '#5b5aff', light: '#904cff' }, secondary: { main: '#5b5aff' }, background: { default: '#f5f5f7', paper: 'rgba(255,255,255,0.85)' }, divider: 'rgba(0,0,0,0.08)', text: { primary: '#1d1d1f', secondary: 'rgba(0,0,0,0.50)' }, error: { main: '#dc3545' }, success: { main: '#10b981' } }, ...baseTheme,
});

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const projectName = params.get('projectName') || null;
  const version = params.get('version') || null;
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('rg-theme') || 'dark'; } catch { return 'dark'; }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('rg-theme', theme); } catch {}
  }, [theme]);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [error, setError] = useState(null);
  const [contextAnchor, setContextAnchor] = useState(null);
  const [contextIndex, setContextIndex] = useState(null);
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  const [expandedRows, setExpandedRows] = useState(new Set());
  const [editingVersion, setEditingVersion] = useState(null);
  const [exportAnchor, setExportAnchor] = useState(null);
  const [exportData, setExportData] = useState(null);
  const [versionDialog, setVersionDialog] = useState(null);
  const [statusMap, setStatusMap] = useState({});

  const showToast = (msg, severity = 'success') => setToast({ open: true, msg, severity });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await fetchProjects();
      setRows(data);
      const status = await fetchQuestionnaireStatusAll();
      setStatusMap(status || {});
    } catch {
      setError('Failed to load data. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAddRow = async () => {
    try {
      const { data } = await createProject({ projectName: '', columns: {} });
      setRows(prev => [...prev, data]);
      showToast('Project added');
    } catch { showToast('Failed to add project', 'error'); }
  };

  const handleInsertAfter = async (afterIndex) => {
    setContextAnchor(null);
    try {
      await insertProject({ afterIndex, projectName: '', columns: {} });
      const { data } = await fetchProjects();
      setRows(data);
      showToast('Row inserted');
    } catch { showToast('Failed to insert row', 'error'); }
  };

  const handleInsertBefore = (rowIndex) => handleInsertAfter(rowIndex - 1);

  const handleDeleteRow = async (id) => {
    setContextAnchor(null);
    if (!window.confirm('Delete this row?')) return;
    try {
      await deleteProject(id);
      setRows(prev => prev.filter(r => r._id !== id));
      showToast('Row deleted');
    } catch { showToast('Failed to delete row', 'error'); }
  };

  const handleCellBlur = async (id, col, value) => {
    setSaving(prev => ({ ...prev, [id]: true }));
    try {
      await updateCell(id, col, value);
      setRows(prev => prev.map(r => {
        if (r._id !== id) return r;
        if (col === 'projectName') return { ...r, projectName: value };
        return { ...r, columns: { ...r.columns, [col]: value } };
      }));
    } catch { showToast('Save failed', 'error'); }
    finally { setSaving(prev => ({ ...prev, [id]: false })); }
  };

  const handleContextMenu = (e, rowIndex) => {
    e.preventDefault();
    setContextIndex(rowIndex);
    setContextAnchor(e.currentTarget);
  };

  const toggleExpand = (id) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Version Management
  const handleOpenVersionDialog = (projectId, projectName) => {
    setVersionDialog({ projectId, projectName, versionName: '' });
  };

  const handleVersionDialogConfirm = async () => {
    if (!versionDialog || !versionDialog.versionName.trim()) {
      showToast('Please enter a version name', 'error');
      return;
    }
    const { projectId, projectName, versionName } = versionDialog;
    try {
      const result = await createQuestionnaire(projectName.trim());
      const versionQId = result?.questionnaireId || null;
      if (!versionQId) {
        showToast('Failed to create questionnaire for version', 'error');
        return;
      }
      const { data } = await addVersion(projectId, versionName, versionQId);
      setRows(prev => prev.map(r => (r._id === projectId ? data : r)));
      showToast(`Version "${versionName}" added`);
      setVersionDialog(null);
      window.open(`${QUESTIONNAIRE_URL}/questionnaire/${versionQId}`, '_blank');
    } catch { showToast('Failed to add version', 'error'); }
  };

  const handleDeleteVersion = async (projectId, versionId) => {
    if (!window.confirm('Delete this version?')) return;
    try {
      const { data } = await deleteVersion(projectId, versionId);
      setRows(prev => prev.map(r => (r._id === projectId ? data : r)));
      showToast('Version deleted');
    } catch { showToast('Failed to delete version', 'error'); }
  };

  const handleRenameVersion = async (projectId, versionId, newName) => {
    if (!newName.trim()) { showToast('Version name cannot be empty', 'error'); return; }
    try {
      const { data } = await updateVersion(projectId, versionId, newName);
      setRows(prev => prev.map(r => (r._id === projectId ? data : r)));
      setEditingVersion(null);
      showToast('Version renamed');
    } catch { showToast('Failed to rename version', 'error'); }
  };

  const handleCopyVersion = async (projectId, versionId, versionName) => {
    try {
      showToast(`Copying version "${versionName}"…`);
      const { data } = await copyVersion(projectId, versionId);
      setRows(prev => prev.map(r => (r._id === projectId ? data : r)));
      const oldNames = rows.find(r => r._id === projectId)?.versions.map(v => v.versionName) || [];
      const newVer = data.versions.find(v => !oldNames.includes(v.versionName));
      showToast(`Version "${versionName}" copied to "${newVer?.versionName || 'new copy'}"`);
      const status = await fetchQuestionnaireStatusAll();
      setStatusMap(status || {});
    } catch { showToast('Failed to copy version', 'error'); }
  };

  const navigateToGrid = (baseUrl, pName, vName) => {
    const p = new URLSearchParams({ projectName: pName || 'Untitled', version: vName || 'Unnamed' });
    window.open(`${baseUrl}?${p.toString()}`, '_blank');
  };

  const answerVersion = async (projectId, projectName, verName, versionObj) => {
    if (!projectName?.trim()) { showToast('Please set a project name first', 'error'); return; }
    const qId = versionObj?.questionnaireId;
    if (!qId) { showToast('No questionnaire linked to this version', 'error'); return; }
    window.open(`${QUESTIONNAIRE_URL}/take/${qId}?version=${encodeURIComponent(verName || '')}`, '_blank');
  };

  const handleExport = (projectName, versionName) => {
    setExportData({ projectName, versionName });
    showToast('Exporting…');
  };

  if (loading) return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: 2 }}>
      <CircularProgress sx={{ color: 'primary.main' }} />
      <Typography variant="body2" color="text.secondary">Connecting to database…</Typography>
    </Box>
  );

  if (error) return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: 2 }}>
      <Box sx={{ width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', bgcolor: 'error.main', color: '#fff', fontSize: 24, fontWeight: 700, boxShadow: '0 0 30px rgba(255,71,96,0.30)' }}>!</Box>
      <Typography color="text.secondary">{error}</Typography>
      <Button variant="contained" color="primary" onClick={loadData}>Retry</Button>
    </Box>
  );

  return (
    <ThemeProvider theme={theme === 'light' ? lightTheme : darkTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
        <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'rgba(120, 100, 255, 0.06)', backdropFilter: 'blur(40px)', borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ minHeight: 64, px: 3 }}>
          <Box sx={{ flexGrow: 1, overflow: 'hidden', minWidth: 0 }}>
            <Typography variant="h5" sx={{ background: theme === 'light' ? 'linear-gradient(180deg, #1d1d1f, rgba(91,90,255,0.80))' : 'linear-gradient(180deg, #fff, rgba(200,195,240,0.60))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1.2 }}>
              Project Grid
            </Typography>
            {projectName && <Typography variant="caption" color="text.secondary" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{projectName} · {version || 'Unnamed'}</Typography>}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>{rows.length} project{rows.length !== 1 ? 's' : ''}</Typography>
            <Button size="small" variant="outlined" color="secondary" onClick={() => handleAddRow()} startIcon={<AddIcon />}>Add Project</Button>
            <IconButton size="small" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} sx={{ border: 1, borderColor: 'divider' }}>
              {theme === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Box sx={{ flex: 1, p: 3 }}>
        <TableContainer component={Paper} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'rgba(120, 100, 255, 0.06)', backdropFilter: 'blur(20px)', overflow: 'auto' }}>
          <Table sx={{ minWidth: 700, tableLayout: 'fixed' }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 260 }}>Project Name</TableCell>
                <TableCell sx={{ width: 340 }}>Version Controls</TableCell>
                <TableCell sx={{ width: 80, textAlign: 'center' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} align="center" sx={{ py: 8 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ width: 44, height: 44, border: 2, borderColor: 'rgba(200,195,240,0.22)', borderRadius: 1, opacity: 0.15 }} />
                      <Typography color="text.secondary">No projects yet.</Typography>
                      <Button variant="contained" color="primary" onClick={handleAddRow}>Add first project</Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row, rowIndex) => {
                  const versionQIds = (row.versions || []).map(v => v.questionnaireId).filter(Boolean);
                  const isAnswered = versionQIds.some(qId => statusMap[qId]?.isAnswered);
                  const subCount = versionQIds.reduce((sum, qId) => sum + (statusMap[qId]?.submissionCount || 0), 0);

                  return (
                    <React.Fragment key={row._id}>
                      <TableRow
                        hover
                        sx={{ opacity: saving[row._id] ? 0.4 : 1, '&:last-child td': { border: 0 }, cursor: 'context-menu' }}
                        onContextMenu={(e) => handleContextMenu(e, rowIndex)}
                      >
                        <TableCell sx={{ bgcolor: 'rgba(120, 100, 255, 0.04)' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TextField
                              size="small"
                              variant="outlined"
                              defaultValue={row.projectName || ''}
                              placeholder="Project name…"
                              onBlur={(e) => handleCellBlur(row._id, 'projectName', e.target.value)}
                              sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.8125rem' } }}
                              fullWidth
                            />
                            {row.projectName && (
                              <Tooltip title={(!row.versions || row.versions.length === 0) ? 'Create a version first' : 'Open latest version\'s questionnaire'}>
                                <IconButton
                                  size="small"
                                  disabled={!row.versions || row.versions.length === 0}
                                  onClick={() => {
                                    const latestVer = row.versions?.[row.versions.length - 1];
                                    if (latestVer?.questionnaireId) {
                                      window.open(`${QUESTIONNAIRE_URL}/questionnaire/${latestVer.questionnaireId}`, '_blank');
                                    } else { showToast('Create a version first', 'error'); }
                                  }}
                                >
                                  <QuestionAnswerIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ verticalAlign: 'top' }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.5 }}>
                              <Typography variant="caption" color="text.secondary">{(row.versions || []).length} version{(row.versions || []).length !== 1 ? 's' : ''}</Typography>
                              <IconButton size="small" onClick={() => toggleExpand(row._id)}>
                                {expandedRows.has(row._id) ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />}
                              </IconButton>
                            </Box>
                            {expandedRows.has(row._id) && (
                              <Fade in={expandedRows.has(row._id)}>
                                <Box sx={{ bgcolor: 'rgba(120, 100, 255, 0.15)', borderRadius: 1, border: 1, borderColor: 'divider', p: 1, mt: 0.5 }}>
                                  {(row.versions || []).length === 0 ? (
                                    <Typography variant="caption" color="text.disabled" sx={{ display: 'block', textAlign: 'center', py: 1, fontStyle: 'italic' }}>No versions yet</Typography>
                                  ) : (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, maxHeight: 200, overflowY: 'auto' }}>
                                      {[...(row.versions || [])].sort((a, b) => {
                                        const regex = /(\d+|\D+)/g;
                                        const partsA = (a.versionName || '').match(regex) || [];
                                        const partsB = (b.versionName || '').match(regex) || [];
                                        const maxLen = Math.max(partsA.length, partsB.length);
                                        for (let i = 0; i < maxLen; i++) {
                                          if (partsA[i] === undefined) return -1;
                                          if (partsB[i] === undefined) return 1;
                                          const isNumA = /^\d+$/.test(partsA[i]);
                                          const isNumB = /^\d+$/.test(partsB[i]);
                                          if (isNumA && isNumB) {
                                            const nA = parseInt(partsA[i], 10);
                                            const nB = parseInt(partsB[i], 10);
                                            if (nA !== nB) return nA - nB;
                                          } else if (partsA[i] !== partsB[i]) return partsA[i].localeCompare(partsB[i]);
                                        }
                                        return 0;
                                      }).map((ver) => (
                                        <Box key={ver._id} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, p: 0.75, borderRadius: 1, '&:hover': { bgcolor: 'rgba(120, 100, 255, 0.04)' } }}>
                                          {editingVersion && editingVersion.projectId === row._id && editingVersion.versionId === ver._id ? (
                                            <TextField
                                              size="small"
                                              variant="outlined"
                                              defaultValue={ver.versionName}
                                              autoFocus
                                              onBlur={(e) => handleRenameVersion(row._id, ver._id, e.target.value)}
                                              onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleRenameVersion(row._id, ver._id, e.target.value);
                                                if (e.key === 'Escape') setEditingVersion(null);
                                              }}
                                              sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.75rem' } }}
                                            />
                                          ) : (
                                            <Typography
                                              variant="caption"
                                              onDoubleClick={() => setEditingVersion({ projectId: row._id, versionId: ver._id })}
                                              sx={{ flex: 1, cursor: 'text', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                            >
                                              {ver.versionName || 'Unnamed'}
                                              {ver.copiedFrom && (
                                                <Typography variant="caption" color="text.disabled" sx={{ ml: 0.75, fontStyle: 'italic', fontSize: '0.625rem' }}>
                                                  (copied from {ver.copiedFrom})
                                                </Typography>
                                              )}
                                            </Typography>
                                          )}
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                                            <Tooltip title="Copy version"><IconButton size="small" sx={{ width: 22, height: 22 }} onClick={() => handleCopyVersion(row._id, ver._id, ver.versionName)}><CopyIcon sx={{ fontSize: 12 }} /></IconButton></Tooltip>
                                            <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.5625rem' }}>Open in:</Typography>
                                            {GRID_LINKS.map(grid => (
                                              <Tooltip key={grid.name} title={grid.name}>
                                                <IconButton size="small" sx={{ width: 22, height: 22, fontSize: 10, fontWeight: 700 }} onClick={() => navigateToGrid(grid.url, row.projectName, ver.versionName)}>
                                                  {grid.icon}
                                                </IconButton>
                                              </Tooltip>
                                            ))}
                                            <Tooltip title="Answer questionnaire">
                                              <IconButton size="small" sx={{ width: 22, height: 22 }} onClick={() => answerVersion(row._id, row.projectName, ver.versionName, ver)}><AnswerIcon sx={{ fontSize: 14 }} /></IconButton>
                                            </Tooltip>
                                            <Tooltip title="Export">
                                              <IconButton size="small" sx={{ width: 22, height: 22 }} onClick={(e) => { setExportAnchor(e.currentTarget); setExportData({ projectName: row.projectName, versionName: ver.versionName }); }}><DownloadIcon sx={{ fontSize: 14 }} /></IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete version">
                                              <IconButton size="small" sx={{ width: 22, height: 22 }} onClick={() => handleDeleteVersion(row._id, ver._id)}><CloseIcon sx={{ fontSize: 12 }} /></IconButton>
                                            </Tooltip>
                                          </Box>
                                        </Box>
                                      ))}
                                    </Box>
                                  )}
                                  <Button fullWidth size="small" variant="outlined" color="primary" onClick={() => handleOpenVersionDialog(row._id, row.projectName)} sx={{ mt: 1, fontSize: '0.6875rem' }}>+ Add Version</Button>
                                </Box>
                              </Fade>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'center' }}>
                            <Tooltip title="Insert row below"><IconButton size="small" onClick={() => handleInsertAfter(rowIndex)}><AddIcon fontSize="small" /></IconButton></Tooltip>
                            <Tooltip title="Delete row"><IconButton size="small" color="error" onClick={() => handleDeleteRow(row._id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {rows.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Button startIcon={<AddIcon />} variant="outlined" color="primary" onClick={handleAddRow} sx={{ borderStyle: 'dashed' }}>
              Add row
            </Button>
          </Box>
        )}
      </Box>

      {/* Version Dialog */}
      <Dialog open={Boolean(versionDialog)} onClose={() => setVersionDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <Typography variant="h6">Add Version</Typography>
          {versionDialog?.projectName && <Typography variant="caption" color="text.secondary">Project: {versionDialog.projectName}</Typography>}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Version Name / Number"
            placeholder="e.g. v1.0, 2.0, Sprint-1"
            value={versionDialog?.versionName || ''}
            onChange={(e) => setVersionDialog(prev => prev ? { ...prev, versionName: e.target.value } : null)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVersionDialog(null)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleVersionDialogConfirm}>
            Add Version & Open Builder
          </Button>
        </DialogActions>
      </Dialog>

      {/* Context Menu */}
      <Menu
        anchorEl={contextAnchor}
        open={Boolean(contextAnchor)}
        onClose={() => setContextAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <MenuItem onClick={() => handleInsertBefore(contextIndex)}>Insert row above</MenuItem>
        <MenuItem onClick={() => handleInsertAfter(contextIndex)}>Insert row below</MenuItem>
        <Divider />
        <MenuItem onClick={() => handleDeleteRow(rows[contextIndex]?._id)} sx={{ color: 'error.main' }}>Delete row</MenuItem>
      </Menu>

      {/* Export Menu */}
      <Menu
        anchorEl={exportAnchor}
        open={Boolean(exportAnchor)}
        onClose={() => setExportAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={async () => {
          setExportAnchor(null);
          showToast('Exporting…');
          try { await exportToWord(exportData?.projectName, exportData?.versionName); showToast('Export complete!'); } catch { showToast('Export failed', 'error'); }
        }}>
          <Typography variant="body2">📄 Word</Typography>
        </MenuItem>
        <MenuItem onClick={async () => {
          setExportAnchor(null);
          showToast('Exporting…');
          try { await exportToExcel(exportData?.projectName, exportData?.versionName); showToast('Export complete!'); } catch { showToast('Export failed', 'error'); }
        }}>
          <Typography variant="body2">📊 Excel</Typography>
        </MenuItem>
        <MenuItem onClick={async () => {
          setExportAnchor(null);
          showToast('Exporting…');
          try { await exportToPDF(exportData?.projectName, exportData?.versionName); showToast('Export complete!'); } catch { showToast('Export failed', 'error'); }
        }}>
          <Typography variant="body2">📕 PDF</Typography>
        </MenuItem>
      </Menu>

      {/* Snackbar Toast */}
      <Snackbar
        open={toast.open}
        autoHideDuration={2500}
        onClose={() => setToast(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        TransitionComponent={Zoom}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ fontWeight: 600 }}>
          {toast.msg}
        </Alert>
      </Snackbar>

      </Box>
    </ThemeProvider>
  );
}
