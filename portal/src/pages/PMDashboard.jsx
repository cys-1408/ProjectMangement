import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GRID_LINKS, questionnaireApi, QUESTIONNAIRE_URL } from '../services/api';
import { exportToWord, exportToExcel, exportToPDF } from '../services/exportService';
import './PMDashboard.css';

export default function PMDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [projectDetails, setProjectDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exportingVersion, setExportingVersion] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingVersion, setCreatingVersion] = useState(false);
  const [newVersionName, setNewVersionName] = useState('');
  const [createError, setCreateError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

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

  // ── Version Creation ────────────────────────────────────────────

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
      // 1. Create questionnaire for this version
      const qaResult = await questionnaireApi.createQuestionnaire(pName);
      const qId = qaResult?.questionnaireId || '';

      // 2. Add version to project via projectGrid API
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

      // 3. Open questionnaire builder, then redirect to take page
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
      <div className="pms-pm-loading">
        <div className="pms-dash-spinner" />
        <p className="pms-pm-error-msg">{error}</p>
        <button className="pms-pm-primary-btn" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="pms-pm-loading">
        <div className="pms-dash-spinner" />
        <p>Loading your project…</p>
      </div>
    );
  }

  if (!user.assignedProjectId || !user.assignedProjectName) {
    return (
      <div className="pms-pm-unassigned">
        <div className="pms-pm-unassigned-card">
          <h1>No Project Assigned</h1>
          <p>
            You don't have any project assigned yet. Please contact your administrator
            to get access to a project.
          </p>
          <button
            className="pms-pm-contact-btn"
            onClick={() => window.location.href = 'mailto:admin@projectpro.com'}
          >
            Contact Admin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pms-pm-dash">
      <div className="pms-pm-dash-inner">
        {/* Project Header */}
        <div className="pms-pm-header">
          <div className="pms-pm-header-info">
            <span className="pms-pm-eyebrow">Assigned Project</span>
            <h1 className="pms-pm-project-name">
              {user.assignedProjectName}
            </h1>
            {projectDetails && (
              <div className="pms-pm-project-meta">
                <span className="pms-pm-meta-item">
                  <strong>{projectDetails.versions?.length || 0}</strong> versions
                </span>
                <button
                  className="pms-pm-create-version-btn"
                  onClick={() => setShowCreateModal(true)}
                >
                  + New Version
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Versions Section */}
        {projectDetails && (
          <div className="pms-pm-versions">
            <div className="pms-pm-section-header">
              <h2 className="pms-pm-section-title">
                Versions
                {projectDetails.versions?.length > 0 && (
                  <span className="pms-pm-section-count">
                    {projectDetails.versions.length}
                  </span>
                )}
              </h2>
              <button
                className="pms-pm-create-version-btn-sm"
                onClick={() => setShowCreateModal(true)}
              >
                + Create Version
              </button>
            </div>

            {(!projectDetails.versions || projectDetails.versions.length === 0) ? (
              <div className="pms-pm-no-versions">
                <p>No versions yet. Create your first version to start managing features.</p>
                <button
                  className="pms-pm-primary-btn"
                  onClick={() => setShowCreateModal(true)}
                >
                  + Create First Version
                </button>
              </div>
            ) : (
              <div className="pms-pm-version-list">
                {[...projectDetails.versions]
                  .sort((a, b) => {
                    const numA = parseFloat(a.versionName?.replace(/[^0-9.]/g, '')) || 0;
                    const numB = parseFloat(b.versionName?.replace(/[^0-9.]/g, '')) || 0;
                    if (numA !== numB) return numA - numB;
                    return (a.versionName || '').localeCompare(b.versionName || '');
                  })
                  .map((ver) => {
                    return (
                      <div key={ver._id} className="pms-pm-version-card">
                        <div className="pms-pm-version-card-header">
                          <div className="pms-pm-version-card-title">
                            <span className="pms-pm-version-name">{ver.versionName}</span>
                          </div>
                          <div className="pms-pm-version-card-actions">
                            <button
                              className="pms-pm-answer-btn"
                              title="Answer questionnaire — writes to Features Grid"
                              onClick={() => handleAnswerQuestionnaire(ver)}
                              disabled={!ver.questionnaireId}
                            >
                              ✏ Answer Questionnaire
                            </button>
                            <span className="pms-pm-version-date">
                              {new Date(ver.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="pms-pm-version-grids">
                          {GRID_LINKS.map((grid) => (
                            <a
                              key={grid.name}
                              href={`${grid.url}?projectName=${encodeURIComponent(
                                user.assignedProjectName
                              )}&version=${encodeURIComponent(ver.versionName)}&token=${encodeURIComponent(token || '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="pms-pm-grid-btn"
                              title={`Open ${grid.name}`}
                            >
                              {grid.name}
                            </a>
                          ))}
                          <div className="pms-export-wrap">
                            <button
                              className="pms-export-btn"
                              disabled={exportingVersion === ver.versionName}
                              onClick={() => setShowExportMenu(
                                showExportMenu?.versionId === ver._id ? null :
                                { projectName: user.assignedProjectName, versionName: ver.versionName, versionId: ver._id }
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
                                    onClick={async () => {
                                      setShowExportMenu(null);
                                      setExportingVersion(ver.versionName);
                                      try {
                                        await exportToExcel(user.assignedProjectName, ver.versionName);
                                      } catch (err) {
                                        console.error('Export failed:', err);
                                      }
                                      setExportingVersion(null);
                                    }}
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
                                    onClick={async () => {
                                      setShowExportMenu(null);
                                      setExportingVersion(ver.versionName);
                                      try {
                                        await exportToWord(user.assignedProjectName, ver.versionName);
                                      } catch (err) {
                                        console.error('Export failed:', err);
                                      }
                                      setExportingVersion(null);
                                    }}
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
                                    onClick={async () => {
                                      setShowExportMenu(null);
                                      setExportingVersion(ver.versionName);
                                      try {
                                        await exportToPDF(user.assignedProjectName, ver.versionName);
                                      } catch (err) {
                                        console.error('Export failed:', err);
                                      }
                                      setExportingVersion(null);
                                    }}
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
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* Project Info */}
        {projectDetails && (
          <div className="pms-pm-info">
            <h2 className="pms-pm-section-title">Project Summary</h2>
            <div className="pms-pm-info-grid">
              <div className="pms-pm-info-card">
                <span className="pms-pm-info-label">Project ID</span>
                <span className="pms-pm-info-value pms-pm-info-mono">{projectDetails._id}</span>
              </div>
              <div className="pms-pm-info-card">
                <span className="pms-pm-info-label">Versions</span>
                <span className="pms-pm-info-value">{projectDetails.versions?.length || 0}</span>
              </div>
              <div className="pms-pm-info-card">
                <span className="pms-pm-info-label">Created</span>
                <span className="pms-pm-info-value">
                  {new Date(projectDetails.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="pms-pm-info-card">
                <span className="pms-pm-info-label">Last Updated</span>
                <span className="pms-pm-info-value">
                  {new Date(projectDetails.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create Version Modal */}
      {showCreateModal && (
        <div className="pms-pm-modal-overlay" onClick={() => { setShowCreateModal(false); setNewVersionName(''); setCreateError(''); }}>
          <div className="pms-pm-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pms-pm-modal-header">
              <h2 className="pms-pm-modal-title">Create New Version</h2>
              <p className="pms-pm-modal-subtitle">A questionnaire builder will open. Build your questions, then use "Answer Questionnaire" to fill answers — they'll be saved directly to this version's Features Grid.</p>
            </div>
            <div className="pms-pm-modal-body">
              {createError && <div className="pms-pm-modal-error">{createError}</div>}
              <div className="pms-pm-modal-field">
                <label htmlFor="new-version-name">Version Name</label>
                <input
                  id="new-version-name"
                  className="pms-pm-modal-input"
                  type="text"
                  value={newVersionName}
                  onChange={(e) => setNewVersionName(e.target.value)}
                  placeholder="e.g. v1.0, 2.0, Sprint-1"
                  autoFocus
                  onKeyDown={(e) => { if (e.key === 'Enter') handleCreateVersion(); if (e.key === 'Escape') { setShowCreateModal(false); setNewVersionName(''); setCreateError(''); } }}
                />
              </div>
            </div>
            <div className="pms-pm-modal-actions">
              <button
                className="pms-pm-modal-btn pms-pm-modal-btn--secondary"
                onClick={() => { setShowCreateModal(false); setNewVersionName(''); setCreateError(''); }}
              >
                Cancel
              </button>
              <button
                className="pms-pm-modal-btn pms-pm-modal-btn--primary"
                onClick={handleCreateVersion}
                disabled={creatingVersion}
              >
                {creatingVersion ? 'Creating…' : 'Create Version & Open Builder'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`pms-pm-toast pms-pm-toast--${toast.type}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
