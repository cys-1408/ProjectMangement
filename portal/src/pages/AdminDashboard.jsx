import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminApi, authApi, GRID_LINKS } from '../services/api';
import { exportToWord, exportToExcel, exportToPDF } from '../services/exportService';
import {
  Box, Typography, Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Select, InputLabel, FormControl,
  Snackbar, Alert, Chip, CircularProgress, Avatar, Tooltip, Menu, useTheme
} from '@mui/material';
import {
  Add as AddIcon, Delete as DeleteIcon, ContentCopy as CopyIcon, Download as DownloadIcon,
  Edit as EditIcon, LockReset as LockResetIcon, PersonOff as PersonOffIcon,
  ExpandMore, ChevronRight
} from '@mui/icons-material';

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [projects, setProjects] = useState([]);
  const [expandedProject, setExpandedProject] = useState(null);
  const [copyingVersion, setCopyingVersion] = useState(null);
  const [deletingVersion, setDeletingVersion] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(null);
  const [exportingVersion, setExportingVersion] = useState(null);

  // Modals
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(null);
  const [resetPwDialog, setResetPwDialog] = useState(null);
  const [createProjectDialog, setCreateProjectDialog] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const [createForm, setCreateForm] = useState({
    username: '', password: '', displayName: '', role: 'project_manager', assignedProjectId: '', assignedProjectName: '',
  });

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const loadData = useCallback(async () => {
    try { setLoading(true); const [usersData, statsData] = await Promise.all([adminApi.getUsers(), adminApi.getStats()]); setUsers(usersData.users || []); setStats(statsData.stats || null); setError(null); }
    catch { setError('Failed to load data. Make sure the auth backend is running.'); }
    finally { setLoading(false); }
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5001/api/projects');
      const data = await res.json();
      const sorted = (Array.isArray(data) ? data : []).sort((a, b) => { const na = parseFloat(a.projectName?.replace(/[^0-9.]/g, '')) || 0; const nb = parseFloat(b.projectName?.replace(/[^0-9.]/g, '')) || 0; return na !== nb ? na - nb : (a.projectName || '').localeCompare(b.projectName || ''); });
      setProjects(sorted);
    } catch {}
  }, []);

  useEffect(() => { if (!user || user.role !== 'admin') { navigate('/', { replace: true }); return; } loadData(); loadProjects(); }, [user, navigate, loadData, loadProjects]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try { await authApi.register(createForm); showToast(`User "${createForm.displayName}" created!`); setCreateDialog(false); setCreateForm({ username: '', password: '', displayName: '', role: 'project_manager', assignedProjectId: '', assignedProjectName: '' }); loadData(); }
    catch (err) { showToast(err.response?.data?.message || 'Failed to create user', 'error'); }
  };

  const handleUpdateUser = async (userId, updates) => {
    try { await adminApi.updateUser(userId, updates); showToast('User updated!'); setEditDialog(null); loadData(); }
    catch (err) { showToast(err.response?.data?.message || 'Failed to update user', 'error'); }
  };

  const handleResetPassword = async (e) => { e.preventDefault(); if (!resetPwDialog) return; try { await adminApi.resetPassword(resetPwDialog.userId, resetPwDialog.newPassword); showToast('Password reset!'); setResetPwDialog(null); } catch (err) { showToast(err.response?.data?.message || 'Failed to reset password', 'error'); } };

  const handleDeactivateUser = async (userId, username) => { if (userId === user._id) { showToast('Cannot deactivate your own account.', 'error'); return; } if (!window.confirm(`Deactivate "${username}"?`)) return; try { await adminApi.updateUser(userId, { isActive: false }); showToast(`User deactivated.`); loadData(); } catch { showToast('Failed to deactivate user', 'error'); } };
  const handleReactivateUser = async (userId, username) => { try { await adminApi.updateUser(userId, { isActive: true }); showToast(`User reactivated.`); loadData(); } catch { showToast('Failed to reactivate user', 'error'); } };
  const handleDeleteUserPermanently = async (userId, username) => { if (userId === user._id) { showToast('Cannot delete your own account.', 'error'); return; } if (!window.confirm(`PERMANENTLY DELETE "${username}"? This CANNOT be undone.`)) return; try { await adminApi.deleteUserPermanently(userId); showToast(`User permanently deleted.`); loadData(); } catch { showToast('Failed to delete user', 'error'); } };

  const handleCreateProject = async (e) => { e.preventDefault(); if (!newProjectName.trim()) { showToast('Project name is required.', 'error'); return; } try { const res = await fetch('http://localhost:5001/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectName: newProjectName.trim(), columns: {} }) }); if (!res.ok) throw new Error(); showToast(`Project "${newProjectName}" created!`); setNewProjectName(''); setCreateProjectDialog(false); loadProjects(); } catch { showToast('Failed to create project.', 'error'); } };
  const handleDeleteProject = async (projectId, projectName) => { if (!window.confirm(`Delete "${projectName}"?`)) return; try { await fetch(`http://localhost:5001/api/projects/${projectId}`, { method: 'DELETE' }); showToast(`Project deleted.`); loadProjects(); } catch { showToast('Failed to delete project.', 'error'); } };
  const handleDeleteVersion = async (projectId, versionId, versionName) => { if (!window.confirm(`Delete version "${versionName}"?`)) return; setDeletingVersion(versionId); try { const res = await fetch(`http://localhost:5001/api/projects/${projectId}/versions/${versionId}`, { method: 'DELETE' }); if (!res.ok) throw new Error(); showToast(`Version deleted.`); loadProjects(); } catch { showToast('Failed to delete version', 'error'); } finally { setDeletingVersion(null); } };
  const handleCopyVersion = async (projectId, versionId, versionName) => { setCopyingVersion(versionId); try { const res = await fetch(`http://localhost:5001/api/projects/${projectId}/versions/${versionId}/copy`, { method: 'POST', headers: { 'Content-Type': 'application/json' } }); if (!res.ok) throw new Error(); showToast(`Version "${versionName}" copied!`); loadProjects(); } catch { showToast('Failed to copy version', 'error'); } finally { setCopyingVersion(null); } };
  const handleExport = async (format, projectName, versionName) => { setShowExportMenu(null); setExportingVersion(versionName); try { if (format === 'word') await exportToWord(projectName, versionName); else if (format === 'excel') await exportToExcel(projectName, versionName); else if (format === 'pdf') await exportToPDF(projectName, versionName); showToast(`Exported as ${format.toUpperCase()}`); } catch { showToast('Export failed', 'error'); } finally { setExportingVersion(null); } };

  const toggleProject = (projectId) => setExpandedProject(expandedProject === projectId ? null : projectId);
  const getGridUrl = (baseUrl, projectName, versionName) => { const sep = baseUrl.includes('?') ? '&' : '?'; const p = new URLSearchParams(); if (projectName) p.set('projectName', projectName); if (versionName) p.set('version', versionName); if (token) p.set('token', token); return `${baseUrl}${sep}${p.toString()}`; };

  if (loading) return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}><CircularProgress /><Typography color="text.secondary">Loading dashboard...</Typography></Box>;
  if (error) return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}><Typography color="error">{error}</Typography><Button variant="contained" onClick={loadData}>Retry</Button></Box>;

  return (
    <Box sx={{ maxWidth: 1600, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 2, md: 4 }, position: 'relative' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ color: 'text.primary', letterSpacing: '-0.02em' }}>Admin Dashboard</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>Welcome, {user?.displayName}. Manage users, assign projects, and oversee all operations.</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateDialog(true)}>Create User</Button>
          <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setCreateProjectDialog(true)}>Create Project</Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      {stats && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 2, mb: 4 }}>
          {[{ label: 'Total Users', value: stats.totalUsers }, { label: 'Project Managers', value: stats.projectManagers }, { label: 'Assigned to Projects', value: stats.assignedPMs }, { label: 'Unassigned', value: stats.unassignedPMs }].map((s, i) => (
            <Paper key={i} sx={{ p: 2.5, border: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: '0.08em', fontWeight: 600 }}>{s.label}</Typography>
              <Typography variant="h4" fontWeight={700} sx={{ color: 'primary.main' }}>{s.value}</Typography>
            </Paper>
          ))}
        </Box>
      )}

      {/* Users Table */}
              <Paper sx={{ mb: 4, border: 1, borderColor: 'divider', overflow: 'hidden', bgcolor: 'background.paper' }}>
        <Box sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={600}>Users</Typography>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Username</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Assigned Project</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 6 }}><Typography color="text.secondary">No users found.</Typography></TableCell></TableRow>
              ) : (
                users.map((u) => (
                  <TableRow key={u._id} hover sx={{ opacity: !u.isActive ? 0.5 : 1 }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}>{u.displayName?.charAt(0)?.toUpperCase() || '?'}</Avatar>
                        <Typography variant="body2" fontWeight={600}>{u.displayName}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="body2" sx={{ fontFamily: 'monospace' }}>@{u.username}</Typography></TableCell>
                    <TableCell>
                      <Chip label={u.role === 'admin' ? 'Admin' : 'PM'} size="small" color={u.role === 'admin' ? 'error' : 'primary'} variant="outlined" />
                    </TableCell>
                    <TableCell><Typography variant="body2" color={u.assignedProjectName ? 'text.primary' : 'text.disabled'}>{u.assignedProjectName || 'Not assigned'}</Typography></TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: u.isActive ? 'success.main' : 'error.main' }} />
                        <Typography variant="body2">{u.isActive ? 'Active' : 'Inactive'}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell><Typography variant="caption" color="text.secondary">{new Date(u.createdAt).toLocaleDateString()}</Typography></TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        <Tooltip title="Edit"><IconButton size="small" onClick={() => setEditDialog(u)}><EditIcon fontSize="small" /></IconButton></Tooltip>
                        <Tooltip title="Reset password"><IconButton size="small" onClick={() => setResetPwDialog({ userId: u._id, username: u.username })}><LockResetIcon fontSize="small" /></IconButton></Tooltip>
                        {u.isActive ? (
                          <Tooltip title="Deactivate"><IconButton size="small" color="warning" onClick={() => handleDeactivateUser(u._id, u.username)}><PersonOffIcon fontSize="small" /></IconButton></Tooltip>
                        ) : (
                          <Tooltip title="Reactivate"><IconButton size="small" color="success" onClick={() => handleReactivateUser(u._id, u.username)}><PersonOffIcon fontSize="small" /></IconButton></Tooltip>
                        )}
                        {u._id !== user._id && (
                          <Tooltip title="Delete permanently"><IconButton size="small" color="error" onClick={() => handleDeleteUserPermanently(u._id, u.username)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Projects & Versions */}
      <Paper sx={{ border: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Box sx={{ p: 2.5, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={600}>Projects & Versions</Typography>
          <Typography variant="body2" color="text.secondary">Click a project to expand and manage versions.</Typography>
        </Box>
        {projects.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}><Typography color="text.secondary">No projects found.</Typography></Box>
        ) : (
          projects.map((project) => (
            <Box key={project._id} sx={{ borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, '&:hover': { bgcolor: 'action.hover' } }}>
                <Button onClick={() => toggleProject(project._id)} sx={{ textTransform: 'none', color: 'inherit', justifyContent: 'flex-start', flex: 1, p: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {expandedProject === project._id ? <ExpandMore fontSize="small" color="primary" /> : <ChevronRight fontSize="small" color="disabled" />}
                    <Typography fontWeight={600}>{project.projectName || 'Untitled Project'}</Typography>
                    <Chip label={`${project.versions?.length || 0} versions`} size="small" variant="outlined" sx={{ height: 22, fontSize: 11 }} />
                  </Box>
                </Button>
                <Tooltip title="Delete project"><IconButton size="small" color="error" onClick={() => handleDeleteProject(project._id, project.projectName)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
              </Box>
              {expandedProject === project._id && (
                <Box sx={{ px: 2, pb: 2 }}>
                  {(!project.versions || project.versions.length === 0) ? (
                    <Typography variant="body2" color="text.disabled" sx={{ py: 2, textAlign: 'center' }}>No versions for this project.</Typography>
                  ) : (
                    [...project.versions].sort((a, b) => (parseFloat(a.versionName?.replace(/[^0-9.]/g, '')) || 0) - (parseFloat(b.versionName?.replace(/[^0-9.]/g, '')) || 0)).map((ver) => (
                      <Paper key={ver._id} variant="outlined" sx={{ p: 2, mb: 1.5, bgcolor: isDark ? 'rgba(120,100,255,0.04)' : 'rgba(0,0,0,0.02)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
                          <Typography variant="subtitle2" fontWeight={700}>{ver.versionName}</Typography>
                          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                            <Button size="small" variant="outlined" onClick={() => handleCopyVersion(project._id, ver._id, ver.versionName)} disabled={copyingVersion === ver._id} sx={{ fontSize: 11 }} startIcon={<CopyIcon />}>
                              {copyingVersion === ver._id ? 'Copying…' : 'Copy'}
                            </Button>
                            <Button size="small" variant="outlined" color="error" onClick={() => handleDeleteVersion(project._id, ver._id, ver.versionName)} disabled={deletingVersion === ver._id} sx={{ fontSize: 11 }} startIcon={<DeleteIcon />}>
                              {deletingVersion === ver._id ? '…' : 'Del'}
                            </Button>
                            <Typography variant="caption" color="text.disabled">{new Date(ver.createdAt).toLocaleDateString()}</Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {GRID_LINKS.map((grid) => (
                            <Button key={grid.name} size="small" variant="text" component="a" href={getGridUrl(grid.url, project.projectName, ver.versionName)} target="_blank" sx={{ fontSize: 10, minWidth: 'auto', p: '2px 8px' }}>{grid.name}</Button>
                          ))}
                          <Box sx={{ position: 'relative', display: 'inline-block' }}>
                            <Button size="small" variant="text" startIcon={<DownloadIcon />} disabled={exportingVersion === ver.versionName} onClick={() => setShowExportMenu(showExportMenu?.versionId === ver._id ? null : { projectName: project.projectName, versionName: ver.versionName, versionId: ver._id })} sx={{ fontSize: 10 }}>
                              {exportingVersion === ver.versionName ? 'Exporting...' : 'Export'}
                            </Button>
                            {showExportMenu?.versionId === ver._id && (
                              <>
                                <Box sx={{ position: 'fixed', inset: 0, zIndex: 999 }} onClick={() => setShowExportMenu(null)} />
                                <Paper elevation={8} sx={{ position: 'absolute', top: '100%', right: 0, zIndex: 1000, minWidth: 160, p: 0.5, border: 1, borderColor: 'divider' }}>
                                  {[{ label: 'Excel', ext: '.xlsx', fn: () => handleExport('excel', project.projectName, ver.versionName) }, { label: 'Word', ext: '.docx', fn: () => handleExport('word', project.projectName, ver.versionName) }, { label: 'PDF', ext: '.pdf', fn: () => handleExport('pdf', project.projectName, ver.versionName) }].map((opt, i) => (
                                    <Button key={i} fullWidth sx={{ justifyContent: 'space-between', textTransform: 'none', fontSize: 12, px: 1.5, py: 0.75 }} onClick={opt.fn}>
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
                    ))
                  )}
                </Box>
              )}
            </Box>
          ))
        )}
      </Paper>

      {/* Create User Dialog */}
      <Dialog open={createDialog} onClose={() => setCreateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create User</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleCreateUser} sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField size="small" label="Username" required value={createForm.username} onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })} />
            <TextField size="small" label="Display Name" required value={createForm.displayName} onChange={(e) => setCreateForm({ ...createForm, displayName: e.target.value })} />
            <TextField size="small" label="Password" type="password" required placeholder="Min. 6 characters" value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} />
            <FormControl size="small"><InputLabel>Role</InputLabel><Select value={createForm.role} label="Role" onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}><MenuItem value="project_manager">Project Manager</MenuItem><MenuItem value="admin">Admin</MenuItem></Select></FormControl>
            <FormControl size="small"><InputLabel>Assign Project</InputLabel><Select value={createForm.assignedProjectId} label="Assign Project" onChange={(e) => { const p = projects.find(p => p._id === e.target.value); setCreateForm({ ...createForm, assignedProjectId: e.target.value, assignedProjectName: p?.projectName || '' }); }}><MenuItem value="">-- No project --</MenuItem>{projects.map(p => <MenuItem key={p._id} value={p._id}>{p.projectName || 'Untitled'}</MenuItem>)}</Select></FormControl>
          </Box>
        </DialogContent>
        <DialogActions><Button onClick={() => setCreateDialog(false)}>Cancel</Button><Button variant="contained" onClick={handleCreateUser}>Create User</Button></DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={Boolean(editDialog)} onClose={() => setEditDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent>
          {editDialog && (
            <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField size="small" label="Display Name" value={editDialog.displayName} onChange={(e) => setEditDialog({ ...editDialog, displayName: e.target.value })} />
              <FormControl size="small"><InputLabel>Assigned Project</InputLabel><Select value={editDialog.assignedProjectId || ''} label="Assigned Project" onChange={(e) => { const p = projects.find(p => p._id === e.target.value); setEditDialog({ ...editDialog, assignedProjectId: e.target.value, assignedProjectName: p?.projectName || '' }); }}><MenuItem value="">-- No project --</MenuItem>{projects.map(p => <MenuItem key={p._id} value={p._id}>{p.projectName || 'Untitled'}</MenuItem>)}</Select></FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setEditDialog(null)}>Cancel</Button><Button variant="contained" onClick={() => handleUpdateUser(editDialog._id, { displayName: editDialog.displayName, assignedProjectId: editDialog.assignedProjectId, assignedProjectName: editDialog.assignedProjectName })}>Save Changes</Button></DialogActions>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={Boolean(resetPwDialog)} onClose={() => setResetPwDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset Password</DialogTitle>
        <DialogContent>
          {resetPwDialog && (
            <Box component="form" onSubmit={handleResetPassword} sx={{ mt: 1 }}>
              <Typography variant="body2" color="text.secondary" mb={2}>Set new password for @{resetPwDialog.username}</Typography>
              <TextField size="small" label="New Password" type="password" fullWidth required placeholder="Min. 6 characters" value={resetPwDialog.newPassword || ''} onChange={(e) => setResetPwDialog({ ...resetPwDialog, newPassword: e.target.value })} />
            </Box>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setResetPwDialog(null)}>Cancel</Button><Button variant="contained" onClick={handleResetPassword}>Reset Password</Button></DialogActions>
      </Dialog>

      {/* Create Project Dialog */}
      <Dialog open={createProjectDialog} onClose={() => setCreateProjectDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Create Project</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleCreateProject} sx={{ mt: 1 }}>
            <TextField size="small" label="Project Name" fullWidth required autoFocus value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)} />
          </Box>
        </DialogContent>
        <DialogActions><Button onClick={() => setCreateProjectDialog(false)}>Cancel</Button><Button variant="contained" onClick={handleCreateProject}>Create Project</Button></DialogActions>
      </Dialog>

      {/* Toast */}
      {toast && <Snackbar open autoHideDuration={2500} onClose={() => setToast(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={toast.type} variant="filled" sx={{ fontWeight: 600 }}>{toast.msg}</Alert></Snackbar>}
    </Box>
  );
}
