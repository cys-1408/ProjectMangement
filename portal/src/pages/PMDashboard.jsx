import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GRID_LINKS, questionnaireApi, QUESTIONNAIRE_URL } from '../services/api';
import { exportToWord, exportToExcel, exportToPDF } from '../services/exportService';
import {
  Box, Typography, Button, IconButton, Paper, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Snackbar, Alert, Chip, CircularProgress, Tooltip, useTheme
} from '@mui/material';
import {
  Add as AddIcon, ContentCopy as CopyIcon, Delete as DeleteIcon, Download as DownloadIcon,
  EditNote as EditNoteIcon, ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';

export default function PMDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [projectDetails, setProjectDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exportingVersion, setExportingVersion] = useState(null);
  const [copyingVersion, setCopyingVersion] = useState(null);
  const [deletingVersion, setDeletingVersion] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingVersion, setCreatingVersion] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');
  const [createError, setCreateError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadProject = useCallback(async () => {
    if (!user.assignedProjectId) return null;
    try {
      const res = await fetch(`http://localhost:5001/api/projects/${user.assignedProjectId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      setProjectDetails(data);
      return data;
    } catch (err) {
      setError('Could not load project details. Make sure the project backend is running.');
      return null;
    }
  }, [user, token]);

  const refreshAllData = useCallback(async () => {
    await loadProject();
  }, [loadProject]);

  useEffect(() => {
    if (!user || user.role !== 'project_manager') {
      navigate('/', { replace: true });
      return;
    }
    const init = async () => {
      setLoading(true);
      await refreshAllData();
      setLoading(false);
    };
    init();
  }, [user, navigate, refreshAllData]);

  const handleCreateVersion = async () => {
    const trimmed = newVersionName.trim();
    if (!trimmed) {
      setCreateError('Please enter a version name.');
      return;
    }
    setCreateError('');
    setCreatingVersion(true);
    try {
      const pName = user.assignedProjectName;
      const qaResult = await questionnaireApi.createQuestionnaire(pName);
      const qId = qaResult?.questionnaireId || '';
      const res = await fetch(`http://localhost:5001/api/projects/${user.assignedProjectId}/versions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ versionName: trimmed, questionnaireId: qId })
      });
      if (!res.ok) throw new Error('Failed to create version');
      const updatedProject = await res.json();
      setProjectDetails(updatedProject);
      if (qId) {
        window.open(
          `${QUESTIONNAIRE_URL}/questionnaire/${qId}?redirectToTake=true&version=${encodeURIComponent(trimmed)}`,
          '_blank'
        );
      }
      setShowCreateModal(false);
      setNewVersionName('');
      showToast(`Version "${trimmed}" created! Complete the questionnaire to populate the Features Grid.`);
    } catch (err) {
      setCreateError(err.message || 'Failed to create version');
    } finally {
      setCreatingVersion(false);
    }
  };

  const handleDeleteVersion = async (projectId, versionId, versionName) => {
    if (!window.confirm(`Delete version "${versionName}"? This will permanently remove the version and all its grid data.`)) return;
    setDeletingVersion(versionId);
    try {
      const res = await fetch(`http://localhost:5001/api/projects/${projectId}/versions/${versionId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (!res.ok) throw new Error('Failed to delete version');
      const updatedProject = await res.json();
      setProjectDetails(updatedProject);
      showToast(`Version "${versionName}" deleted.`);
    } catch (err) {
      showToast(err.message || 'Failed to delete version', 'error');
    } finally {
      setDeletingVersion(null);
    }
  };

  const handleCopyVersion = async (projectId, versionId, versionName) => {
    setCopyingVersion(versionId);
    try {
      const res = await fetch(`http://localhost:5001/api/projects/${projectId}/versions/${versionId}/copy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });
      if (!res.ok) throw new Error('Failed to copy version');
      const updatedProject = await res.json();
      setProjectDetails(updatedProject);
      showToast(`Version "${versionName}" copied successfully!`);
    } catch (err) {
      showToast(err.message || 'Failed to copy version', 'error');
    } finally {
      setCopyingVersion(null);
    }
  };

  const handleAnswerQuestionnaire = (ver) => {
    if (ver.questionnaireId) {
      window.open(
        `${QUESTIONNAIRE_URL}/take/${ver.questionnaireId}?version=${encodeURIComponent(ver.versionName || '')}&token=${encodeURIComponent(token || '')}`,
        '_blank'
      );
    } else {
      showToast('No questionnaire linked to this version', 'error');
    }
  };

  if (error) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: 2 }}>
        <CircularProgress />
        <Typography color="error">{error}</Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>Retry</Button>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: 2 }}>
        <CircularProgress />
        <Typography color="text.secondary">Loading your project…</Typography>
      </Box>
    );
  }

  if (!user.assignedProjectId || !user.assignedProjectName) {
    return (
      <Box sx={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
        <Paper elevation={0} sx={{ textAlign: 'center', maxWidth: 400, p: 6, border: 1, borderColor: 'divider', borderRadius: 3 }}>
          <Typography variant="h5" fontWeight={700} mb={1.5}>No Project Assigned</Typography>
          <Typography variant="body2" color="text.secondary" mb={3} sx={{ lineHeight: 1.7 }}>
            You don't have any project assigned yet. Please contact your administrator to get access to a project.
          </Typography>
          <Button variant="contained" component="a" href="mailto:admin@projectpro.com">Contact Admin</Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 2, md: 4 }, pt: '84px', position: 'relative' }}>
      {/* Header */}
      <Box mb={4}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Typography
            variant="overline"
            sx={{ fontWeight: 700, letterSpacing: '0.12em', color: 'primary.main', background: theme => `linear-gradient(135deg, ${theme.palette.primary.main}, #a060ff)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >
            Assigned Project
          </Typography>
        </Box>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.03em', mb: 1 }}>
          {user.assignedProjectName}
        </Typography>
        {projectDetails && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary">
              <Typography component="span" fontWeight={700} color="text.primary">{projectDetails.versions?.length || 0}</Typography> versions
            </Typography>
            <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={() => setShowCreateModal(true)}>
              + New Version
            </Button>
          </Box>
        )}
      </Box>

      {/* Versions Section */}
      {projectDetails && (
        <Box mb={5}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>
              Versions
              {projectDetails.versions?.length > 0 && (
                <Chip
                  label={projectDetails.versions.length}
                  size="small"
                  variant="outlined"
                  color="primary"
                  sx={{ ml: 1, height: 22, fontSize: 11 }}
                />
              )}
            </Typography>
            <Button variant="outlined" size="small" startIcon={<AddIcon />} onClick={() => setShowCreateModal(true)}>
              + Create Version
            </Button>
          </Box>

          {(!projectDetails.versions || projectDetails.versions.length === 0) ? (
            <Paper variant="outlined" sx={{ textAlign: 'center', py: 6, px: 3, borderStyle: 'dashed' }}>
              <Typography variant="body2" color="text.secondary" mb={2}>
                No versions yet. Create your first version to start managing features.
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setShowCreateModal(true)}>
                + Create First Version
              </Button>
            </Paper>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {[...projectDetails.versions]
                .sort((a, b) => {
                  const numA = parseFloat(a.versionName?.replace(/[^0-9.]/g, '')) || 0;
                  const numB = parseFloat(b.versionName?.replace(/[^0-9.]/g, '')) || 0;
                  if (numA !== numB) return numA - numB;
                  return (a.versionName || '').localeCompare(b.versionName || '');
                })
                .map((ver) => (
                  <Paper
                    key={ver._id}
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      transition: 'all 0.2s ease',
                      '&:hover': { borderColor: 'primary.main', boxShadow: theme => `0 0 0 3px ${theme.palette.primary.main}15` }
                    }}
                  >
                    {/* Version Header */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, gap: 2, flexWrap: 'wrap' }}>
                      <Typography variant="subtitle1" fontWeight={600}>{ver.versionName}</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Tooltip title="Copy version — creates next version in series with all grid data">
                          <span>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<CopyIcon />}
                              onClick={() => handleCopyVersion(projectDetails._id, ver._id, ver.versionName)}
                              disabled={copyingVersion === ver._id}
                              sx={{ fontSize: 11 }}
                            >
                              {copyingVersion === ver._id ? 'Copying…' : 'Copy'}
                            </Button>
                          </span>
                        </Tooltip>
                        <Tooltip title="Delete version">
                          <span>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<DeleteIcon />}
                              onClick={() => handleDeleteVersion(projectDetails._id, ver._id, ver.versionName)}
                              disabled={deletingVersion === ver._id}
                              sx={{ fontSize: 11 }}
                            >
                              {deletingVersion === ver._id ? '…' : 'Del'}
                            </Button>
                          </span>
                        </Tooltip>
                        <Tooltip title="Answer questionnaire — writes to Features Grid">
                          <span>
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              startIcon={<EditNoteIcon />}
                              onClick={() => handleAnswerQuestionnaire(ver)}
                              disabled={!ver.questionnaireId}
                              sx={{ fontSize: 11 }}
                            >
                              Answer Questionnaire
                            </Button>
                          </span>
                        </Tooltip>
                        <Typography variant="caption" color="text.disabled">
                          {new Date(ver.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Grid Links & Export */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
                      {GRID_LINKS.map((grid) => {
                        const sep = grid.url.includes('?') ? '&' : '?';
                        const p = new URLSearchParams();
                        if (user.assignedProjectName) p.set('projectName', user.assignedProjectName);
                        if (ver.versionName) p.set('version', ver.versionName);
                        if (token) p.set('token', token);
                        return (
                          <Button
                            key={grid.name}
                            size="small"
                            variant="text"
                            component="a"
                            href={`${grid.url}${sep}${p.toString()}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ fontSize: 10, minWidth: 'auto', px: 1 }}
                            endIcon={<ArrowForwardIcon sx={{ fontSize: 10 }} />}
                          >
                            {grid.name}
                          </Button>
                        );
                      })}
                      {/* Export Dropdown */}
                      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                        <Button
                          size="small"
                          variant="text"
                          startIcon={<DownloadIcon />}
                          disabled={exportingVersion === ver.versionName}
                          onClick={() => setShowExportMenu(
                            showExportMenu?.versionId === ver._id ? null :
                            { projectName: user.assignedProjectName, versionName: ver.versionName, versionId: ver._id }
                          )}
                          sx={{ fontSize: 10 }}
                        >
                          {exportingVersion === ver.versionName ? 'Exporting...' : 'Export'}
                        </Button>
                        {showExportMenu?.versionId === ver._id && (
                          <>
                            <Box sx={{ position: 'fixed', inset: 0, zIndex: 999 }} onClick={() => setShowExportMenu(null)} />
                            <Paper
                              elevation={8}
                              sx={{ position: 'absolute', top: '100%', right: 0, zIndex: 1000, minWidth: 160, p: 0.5, border: 1, borderColor: 'divider' }}
                            >
                              {[
                                { label: 'Excel', ext: '.xlsx', fn: async () => {
                                  setShowExportMenu(null);
                                  setExportingVersion(ver.versionName);
                                  try { await exportToExcel(user.assignedProjectName, ver.versionName); } catch (err) { console.error(err); }
                                  setExportingVersion(null);
                                }},
                                { label: 'Word', ext: '.docx', fn: async () => {
                                  setShowExportMenu(null);
                                  setExportingVersion(ver.versionName);
                                  try { await exportToWord(user.assignedProjectName, ver.versionName); } catch (err) { console.error(err); }
                                  setExportingVersion(null);
                                }},
                                { label: 'PDF', ext: '.pdf', fn: async () => {
                                  setShowExportMenu(null);
                                  setExportingVersion(ver.versionName);
                                  try { await exportToPDF(user.assignedProjectName, ver.versionName); } catch (err) { console.error(err); }
                                  setExportingVersion(null);
                                }}
                              ].map((opt, i) => (
                                <Button
                                  key={i}
                                  fullWidth
                                  sx={{ justifyContent: 'space-between', textTransform: 'none', fontSize: 12, px: 1.5, py: 0.75 }}
                                  onClick={opt.fn}
                                >
                                  <span>{opt.label}</span>
                                  <Typography variant="caption" color="text.disabled" sx={{ fontFamily: 'monospace' }}>{opt.ext}</Typography>
                                </Button>
                              ))}
                            </Paper>
                          </>
                        )}
                      </Box>
                    </Box>
                  </Paper>
                ))}
            </Box>
          )}
        </Box>
      )}

      {/* Project Summary */}
      {projectDetails && (
        <Box sx={{ pt: 3, borderTop: 1, borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700} mb={2}>Project Summary</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2 }}>
            {[
              { label: 'Project ID', value: projectDetails._id, mono: true },
              { label: 'Versions', value: projectDetails.versions?.length || 0 },
              { label: 'Created', value: new Date(projectDetails.createdAt).toLocaleDateString() },
              { label: 'Last Updated', value: new Date(projectDetails.updatedAt).toLocaleDateString() }
            ].map((s, i) => (
              <Paper key={i} variant="outlined" sx={{ p: 2.5 }}>
                <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: '0.06em', fontWeight: 600, display: 'block', mb: 0.5 }}>
                  {s.label}
                </Typography>
                <Typography variant="body1" fontWeight={600} sx={s.mono ? { fontFamily: 'monospace', fontSize: 13, color: 'text.secondary' } : {}}>
                  {s.value}
                </Typography>
              </Paper>
            ))}
          </Box>
        </Box>
      )}

      {/* Create Version Modal */}
      <Dialog open={showCreateModal} onClose={() => { setShowCreateModal(false); setNewVersionName(''); setCreateError(''); }} maxWidth="xs" fullWidth>
        <DialogTitle>Create New Version</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            A questionnaire builder will open. Build your questions, then use "Answer Questionnaire" to fill answers — they'll be saved directly to this version's Features Grid.
          </Typography>
          {createError && (
            <Alert severity="error" sx={{ mb: 2, py: 0, '& .MuiAlert-message': { fontSize: 12, fontWeight: 500 } }}>{createError}</Alert>
          )}
          <TextField
            fullWidth
            size="small"
            label="Version Name"
            placeholder="e.g. v1.0, 2.0, Sprint-1"
            value={newVersionName}
            onChange={(e) => setNewVersionName(e.target.value)}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateVersion();
              if (e.key === 'Escape') { setShowCreateModal(false); setNewVersionName(''); setCreateError(''); }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setShowCreateModal(false); setNewVersionName(''); setCreateError(''); }}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateVersion} disabled={creatingVersion}>
            {creatingVersion ? 'Creating…' : 'Create Version & Open Builder'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast */}
      {toast && (
        <Snackbar open autoHideDuration={3000} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
          <Alert severity={toast.type} variant="filled" sx={{ fontWeight: 600 }}>{toast.msg}</Alert>
        </Snackbar>
      )}
    </Box>
  );
}
