import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminApi, authApi, GRID_LINKS } from '../services/api';
import { exportToWord, exportToExcel, exportToPDF } from '../services/exportService';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(null);
  const [showResetPwModal, setShowResetPwModal] = useState(null);
  const [projects, setProjects] = useState([]);
  const [expandedProject, setExpandedProject] = useState(null);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [exportingVersion, setExportingVersion] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(null); // { projectName, versionName, versionId }
  const [createForm, setCreateForm] = useState({
    username: '',
    password: '',
    displayName: '',
    role: 'project_manager',
    assignedProjectId: '',
    assignedProjectName: '',
  });

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [usersData, statsData] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getStats(),
      ]);
      setUsers(usersData.users || []);
      setStats(statsData.stats || null);
      setError(null);
    } catch (err) {
      setError('Failed to load data. Make sure the auth backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load projects from project grid backend
  const loadProjects = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5001/api/projects');
      const data = await res.json();
      // Sort projects numerically by extracting numbers from project names
      const sorted = (Array.isArray(data) ? data : []).sort((a, b) => {
        const numA = parseFloat(a.projectName?.replace(/[^0-9.]/g, '')) || 0;
        const numB = parseFloat(b.projectName?.replace(/[^0-9.]/g, '')) || 0;
        if (numA !== numB) return numA - numB;
        return (a.projectName || '').localeCompare(b.projectName || '');
      });
      setProjects(sorted);
    } catch {
      // Projects backend may not be running
    }
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/', { replace: true });
      return;
    }
    loadData();
    loadProjects();
  }, [user, navigate, loadData, loadProjects]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await authApi.register(createForm);
      showToast(`User "${createForm.displayName}" created successfully!`);
      setShowCreateModal(false);
      setCreateForm({ username: '', password: '', displayName: '', role: 'project_manager', assignedProjectId: '', assignedProjectName: '' });
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create user', 'error');
    }
  };

  const handleUpdateUser = async (userId, updates) => {
    try {
      await adminApi.updateUser(userId, updates);
      showToast('User updated successfully!');
      setShowEditModal(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user', 'error');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!showResetPwModal) return;
    try {
      await adminApi.resetPassword(showResetPwModal.userId, showResetPwModal.newPassword);
      showToast('Password reset successfully!');
      setShowResetPwModal(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to reset password', 'error');
    }
  };

  const handleDeactivateUser = async (userId, username) => {
    if (userId === user._id) {
      showToast('You cannot deactivate your own account.', 'error');
      return;
    }
    if (!window.confirm(`Deactivate user "${username}"? They will lose access until reactivated.`)) return;
    try {
      await adminApi.updateUser(userId, { isActive: false });
      showToast(`User "${username}" deactivated.`);
      loadData();
    } catch (err) {
      showToast('Failed to deactivate user', 'error');
    }
  };

  const handleReactivateUser = async (userId, username) => {
    try {
      await adminApi.updateUser(userId, { isActive: true });
      showToast(`User "${username}" reactivated.`);
      loadData();
    } catch (err) {
      showToast('Failed to reactivate user', 'error');
    }
  };

  const handleDeleteUserPermanently = async (userId, username) => {
    if (userId === user._id) {
      showToast('You cannot permanently delete your own account.', 'error');
      return;
    }
    if (!window.confirm(`PERMANENTLY DELETE user "${username}"?\n\nThis action CANNOT be undone. All data for this user will be permanently removed.`)) return;
    try {
      await adminApi.deleteUserPermanently(userId);
      showToast(`User "${username}" permanently deleted.`);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete user', 'error');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) {
      showToast('Project name is required.', 'error');
      return;
    }
    try {
      const res = await fetch('http://localhost:5001/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName: newProjectName.trim(), columns: {} }),
      });
      if (!res.ok) throw new Error('Failed to create project');
      showToast(`Project "${newProjectName}" created!`);
      setNewProjectName('');
      setShowCreateProjectModal(false);
      loadProjects();
    } catch (err) {
      showToast('Failed to create project. Make sure the project backend is running.', 'error');
    }
  };

  const handleDeleteProject = async (projectId, projectName) => {
    if (!window.confirm(`Delete project "${projectName}"? This will permanently remove the project and all its versions.`)) return;
    try {
      const res = await fetch(`http://localhost:5001/api/projects/${projectId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete project');
      showToast(`Project "${projectName}" deleted.`);
      loadProjects();
    } catch (err) {
      showToast('Failed to delete project.', 'error');
    }
  };

  const handleExport = async (format, projectName, versionName) => {
    setShowExportMenu(null);
    setExportingVersion(versionName);
    try {
      if (format === 'word') await exportToWord(projectName, versionName);
      else if (format === 'excel') await exportToExcel(projectName, versionName);
      else if (format === 'pdf') await exportToPDF(projectName, versionName);
      showToast(`Exported as ${format.toUpperCase()}`);
    } catch (err) {
      showToast(`Export failed: ${err.message}`, 'error');
    } finally {
      setExportingVersion(null);
    }
  };

  const toggleProject = (projectId) => {
    setExpandedProject(expandedProject === projectId ? null : projectId);
  };

  const getGridUrl = (baseUrl, projectName, versionName) => {
    const separator = baseUrl.includes('?') ? '&' : '?';
    const params = new URLSearchParams();
    if (projectName) params.set('projectName', projectName);
    if (versionName) params.set('version', versionName);
    if (token) params.set('token', token);
    return `${baseUrl}${separator}${params.toString()}`;
  };

  if (loading) {
    return (
      <div className="pms-dash-loading">
        <div className="pms-dash-spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pms-dash-error">
        <p>{error}</p>
        <button onClick={loadData}>Retry</button>
      </div>
    );
  }

  return (
    <div className="pms-dash">
      <div className="pms-dash-header">
        <div>
          <h1 className="pms-dash-title">Admin Dashboard</h1>
          <p className="pms-dash-subtitle">
            Welcome, {user?.displayName}. Manage users, assign projects, and oversee all operations.
          </p>
        </div>
        <div className="pms-dash-header-actions">
          <button
            className="pms-dash-btn pms-dash-btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            <span>+</span> Create User
          </button>
          <button
            className="pms-dash-btn"
            onClick={() => setShowCreateProjectModal(true)}
          >
            <span>+</span> Create Project
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="pms-stats-row">
          <div className="pms-stat-box">
            <span className="pms-stat-box-num">{stats.totalUsers}</span>
            <span className="pms-stat-box-label">Total Users</span>
          </div>
          <div className="pms-stat-box">
            <span className="pms-stat-box-num">{stats.projectManagers}</span>
            <span className="pms-stat-box-label">Project Managers</span>
          </div>
          <div className="pms-stat-box">
            <span className="pms-stat-box-num">{stats.assignedPMs}</span>
            <span className="pms-stat-box-label">Assigned to Projects</span>
          </div>
          <div className="pms-stat-box">
            <span className="pms-stat-box-num">{stats.unassignedPMs}</span>
            <span className="pms-stat-box-label">Unassigned</span>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="pms-dash-table-wrap">
        <table className="pms-dash-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Username</th>
              <th>Role</th>
              <th>Assigned Project</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="pms-dash-empty">
                  <p>No users found. Create your first Project Manager.</p>
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className={!u.isActive ? 'pms-dash-row-inactive' : ''}>
                  <td>
                    <div className="pms-dash-user-cell">
                      <span className="pms-dash-user-avatar">
                        {u.displayName?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                      <span className="pms-dash-user-name">{u.displayName}</span>
                    </div>
                  </td>
                  <td><span className="pms-dash-cell-mono">@{u.username}</span></td>
                  <td>
                    <span className={`pms-dash-role-badge ${u.role === 'admin' ? 'pms-dash-role-admin' : 'pms-dash-role-pm'}`}>
                      {u.role === 'admin' ? 'Admin' : 'PM'}
                    </span>
                  </td>
                  <td>
                    {u.assignedProjectName ? (
                      <span className="pms-dash-project-name">{u.assignedProjectName}</span>
                    ) : (
                      <span className="pms-dash-na">Not assigned</span>
                    )}
                  </td>
                  <td>
                    <span className={`pms-dash-status-dot ${u.isActive ? 'pms-dash-status-active' : 'pms-dash-status-inactive'}`} />
                    {u.isActive ? 'Active' : 'Inactive'}
                  </td>
                  <td className="pms-dash-cell-date">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div className="pms-dash-actions">
                      <button
                        className="pms-dash-action-btn pms-dash-action-edit"
                        title="Edit user"
                        onClick={() => setShowEditModal(u)}
                      >
                        Edit
                      </button>
                      <button
                        className="pms-dash-action-btn pms-dash-action-reset"
                        title="Reset password"
                        onClick={() => setShowResetPwModal({ userId: u._id, username: u.username })}
                      >
                        PW
                      </button>
                      {u.isActive ? (
                        <button
                          className="pms-dash-action-btn pms-dash-action-delete"
                          title="Deactivate user"
                          onClick={() => handleDeactivateUser(u._id, u.username)}
                        >
                          Off
                        </button>
                      ) : (
                        <button
                          className="pms-dash-action-btn pms-dash-action-reactivate"
                          title="Reactivate user"
                          onClick={() => handleReactivateUser(u._id, u.username)}
                        >
                          On
                        </button>
                      )}
                      {u._id !== user._id && (
                        <button
                          className="pms-dash-action-btn pms-dash-action-permdelete"
                          title="Permanently delete user"
                          onClick={() => handleDeleteUserPermanently(u._id, u.username)}
                        >
                          Del
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Projects & Versions Browser */}
      <div className="pms-projects-section">
        <div className="pms-dash-section-header">
          <div>
            <h2 className="pms-dash-section-title">Projects & Versions</h2>
            <p className="pms-dash-section-desc">
              Create and manage projects with their versions. Click a project to expand and access grid dashboards and exports.
            </p>
          </div>
        </div>
        {projects.length === 0 ? (
          <div className="pms-projects-empty">
            <p>No projects found. Create your first project above.</p>
          </div>
        ) : (
          <div className="pms-projects-list">
            {projects.map((project) => (
              <div key={project._id} className="pms-project-card">
                <div className="pms-project-header">
                  <button
                    className="pms-project-header-btn"
                    onClick={() => toggleProject(project._id)}
                  >
                    <div className="pms-project-header-left">
                      <span className={`pms-project-chevron ${expandedProject === project._id ? 'pms-project-chevron-open' : ''}`} />
                      <span className="pms-project-name">{project.projectName || 'Untitled Project'}</span>
                      <span className="pms-project-version-count">
                        {project.versions?.length || 0} version{project.versions?.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </button>
                  <div className="pms-project-header-actions">
                    <button
                      className="pms-dash-action-btn pms-dash-action-delete"
                      title="Delete project"
                      onClick={() => handleDeleteProject(project._id, project.projectName)}
                    >
                      Del
                    </button>
                  </div>
                </div>
                {expandedProject === project._id && (
                  <div className="pms-project-versions">
                    {(!project.versions || project.versions.length === 0) ? (
                      <div className="pms-project-no-versions">
                        <span>No versions for this project.</span>
                      </div>
                    ) : (
                      [...project.versions]
                        .sort((a, b) => {
                          const numA = parseFloat(a.versionName?.replace(/[^0-9.]/g, '')) || 0;
                          const numB = parseFloat(b.versionName?.replace(/[^0-9.]/g, '')) || 0;
                          if (numA !== numB) return numA - numB;
                          return (a.versionName || '').localeCompare(b.versionName || '');
                        })
                        .map((ver) => (
                          <div key={ver._id} className="pms-version-card">
                            <div className="pms-version-header">
                              <span className="pms-version-name">{ver.versionName}</span>
                              <div className="pms-version-date">
                                {new Date(ver.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="pms-version-grids">
                              {GRID_LINKS.map((grid) => (
                                <a
                                  key={grid.name}
                                  href={getGridUrl(grid.url, project.projectName, ver.versionName)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="pms-version-grid-btn"
                                  title={`Open ${grid.name}`}
                                >
                                  <span className="pms-version-grid-label">{grid.name}</span>
                                </a>
                              ))}
                              <div className="pms-export-wrap">
                                <button
                                  className="pms-export-btn"
                                  disabled={exportingVersion === ver.versionName}
                                  onClick={() => setShowExportMenu(
                                    showExportMenu?.versionId === ver._id ? null :
                                    { projectName: project.projectName, versionName: ver.versionName, versionId: ver._id }
                                  )}
                                >
                                  <svg className="pms-export-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M10 3v10M7 10l3 3 3-3M4 15v1a2 2 0 002 2h8a2 2 0 002-2v-1"/>
                                  </svg>
                                  {exportingVersion === ver.versionName ? 'Exporting...' : 'Export'}
                                </button>
                                {showExportMenu?.versionId === ver._id && (
                                  <>
                                    <div className="pms-export-backdrop" onClick={() => setShowExportMenu(null)} />
                                    <div className="pms-export-dropdown">
                                      <button
                                        className="pms-export-option"
                                        onClick={() => handleExport('excel', project.projectName, ver.versionName)}
                                      >
                                        <span className="pms-export-option-icon pms-export-icon-excel">
                                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/><polyline points="10 9 9 9 8 9"/>
                                          </svg>
                                        </span>
                                        <div className="pms-export-option-info">
                                          <span className="pms-export-option-label">Excel</span>
                                          <span className="pms-export-option-hint">Spreadsheet</span>
                                        </div>
                                        <span className="pms-export-option-ext">.xlsx</span>
                                      </button>
                                      <div className="pms-export-divider" />
                                      <button
                                        className="pms-export-option"
                                        onClick={() => handleExport('word', project.projectName, ver.versionName)}
                                      >
                                        <span className="pms-export-option-icon pms-export-icon-word">
                                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
                                          </svg>
                                        </span>
                                        <div className="pms-export-option-info">
                                          <span className="pms-export-option-label">Word</span>
                                          <span className="pms-export-option-hint">Document</span>
                                        </div>
                                        <span className="pms-export-option-ext">.docx</span>
                                      </button>
                                      <div className="pms-export-divider" />
                                      <button
                                        className="pms-export-option"
                                        onClick={() => handleExport('pdf', project.projectName, ver.versionName)}
                                      >
                                        <span className="pms-export-option-icon pms-export-icon-pdf">
                                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h1v1H9zM12 13h1v3h-1zM15 11h1v5h-1z"/>
                                          </svg>
                                        </span>
                                        <div className="pms-export-option-info">
                                          <span className="pms-export-option-label">PDF</span>
                                          <span className="pms-export-option-hint">Document</span>
                                        </div>
                                        <span className="pms-export-option-ext">.pdf</span>
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateProjectModal && (
        <div className="pms-modal-overlay" onClick={() => setShowCreateProjectModal(false)}>
          <div className="pms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pms-modal-header">
              <h2>Create Project</h2>
              <p>Create a new project to start managing versions and grids.</p>
            </div>
            <form onSubmit={handleCreateProject} className="pms-modal-form">
              <div className="pms-modal-field">
                <label>Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Project Alpha"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="pms-modal-actions">
                <button type="button" className="pms-dash-btn" onClick={() => setShowCreateProjectModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="pms-dash-btn pms-dash-btn-primary">
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="pms-modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="pms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pms-modal-header">
              <h2>Create User</h2>
              <p>Create a new user account with role and project assignment</p>
            </div>
            <form onSubmit={handleCreateUser} className="pms-modal-form">
              <div className="pms-modal-field">
                <label>Username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. john.doe"
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                />
              </div>
              <div className="pms-modal-field">
                <label>Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={createForm.displayName}
                  onChange={(e) => setCreateForm({ ...createForm, displayName: e.target.value })}
                />
              </div>
              <div className="pms-modal-field">
                <label>Password</label>
                <input
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                />
              </div>
              <div className="pms-modal-field">
                <label>Role</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                >
                  <option value="project_manager">Project Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="pms-modal-field">
                <label>Assign Project (Optional)</label>
                <select
                  value={createForm.assignedProjectId}
                  onChange={(e) => {
                    const project = projects.find((p) => p._id === e.target.value);
                    setCreateForm({
                      ...createForm,
                      assignedProjectId: e.target.value,
                      assignedProjectName: project?.projectName || '',
                    });
                  }}
                >
                  <option value="">-- No project assigned --</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.projectName || 'Untitled Project'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pms-modal-actions">
                <button type="button" className="pms-dash-btn" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="pms-dash-btn pms-dash-btn-primary">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="pms-modal-overlay" onClick={() => setShowEditModal(null)}>
          <div className="pms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pms-modal-header">
              <h2>Edit User</h2>
              <p>Update {showEditModal.displayName}</p>
            </div>
            <form
              className="pms-modal-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateUser(showEditModal._id, {
                  displayName: showEditModal.displayName,
                  assignedProjectId: showEditModal.assignedProjectId,
                  assignedProjectName: showEditModal.assignedProjectName,
                });
              }}
            >
              <div className="pms-modal-field">
                <label>Display Name</label>
                <input
                  type="text"
                  required
                  value={showEditModal.displayName}
                  onChange={(e) =>
                    setShowEditModal({ ...showEditModal, displayName: e.target.value })
                  }
                />
              </div>
              <div className="pms-modal-field">
                <label>Assigned Project</label>
                <select
                  value={showEditModal.assignedProjectId || ''}
                  onChange={(e) => {
                    const project = projects.find((p) => p._id === e.target.value);
                    setShowEditModal({
                      ...showEditModal,
                      assignedProjectId: e.target.value,
                      assignedProjectName: project?.projectName || '',
                    });
                  }}
                >
                  <option value="">-- No project assigned --</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.projectName || 'Untitled Project'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="pms-modal-actions">
                <button type="button" className="pms-dash-btn" onClick={() => setShowEditModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="pms-dash-btn pms-dash-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetPwModal && (
        <div className="pms-modal-overlay" onClick={() => setShowResetPwModal(null)}>
          <div className="pms-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pms-modal-header">
              <h2>Reset Password</h2>
              <p>Set new password for @{showResetPwModal.username}</p>
            </div>
            <form onSubmit={handleResetPassword} className="pms-modal-form">
              <div className="pms-modal-field">
                <label>New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  value={showResetPwModal.newPassword || ''}
                  onChange={(e) =>
                    setShowResetPwModal({ ...showResetPwModal, newPassword: e.target.value })
                  }
                />
              </div>
              <div className="pms-modal-actions">
                <button type="button" className="pms-dash-btn" onClick={() => setShowResetPwModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="pms-dash-btn pms-dash-btn-primary">
                  Reset Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className={`pms-toast pms-toast--${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
