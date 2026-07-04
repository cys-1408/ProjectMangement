import React, { useState, useEffect, useRef, useCallback } from 'react';
import scheduleApi from '../services/scheduleApi';

export default function ProjectSchedulePage({ projectName, version }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [error, setError] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [toast, setToast] = useState(null);
  const menuRef = useRef(null);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const fetchRows = useCallback(async () => {
    try {
      setLoading(true);
      const data = await scheduleApi.getAll(projectName, version);
      setRows(data);
      setError(null);
    } catch {
      setError('Failed to load grid data. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [projectName, version]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setContextMenu(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleAddRow = async () => {
    try {
      const newRow = await scheduleApi.create(projectName, version, {
        task: '',
        subTask: '',
        plannedStartDate: '',
        plannedEndDate: '',
        actualStartDate: '',
        actualEndDate: '',
        percentage: 0,
        milestone: false
      });
      setRows(prev => [...prev, newRow]);
      showToast('Row added');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add row';
      showToast(msg, 'error');
    }
  };

  const handleInsertAfter = async (afterIndex) => {
    setContextMenu(null);
    try {
      await scheduleApi.create(projectName, version, {
        task: '',
        subTask: '',
        plannedStartDate: '',
        plannedEndDate: '',
        actualStartDate: '',
        actualEndDate: '',
        percentage: 0,
        milestone: false
      });
      const data = await scheduleApi.getAll(projectName, version);
      setRows(data);
      showToast('Row inserted');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to insert row';
      showToast(msg, 'error');
    }
  };

  const handleInsertBefore = (rowIndex) => handleInsertAfter(rowIndex - 1);

  const handleUpdateRow = async (id, field, value) => {
    setSaving(prev => ({ ...prev, [id]: true }));
    try {
      await scheduleApi.update(id, { [field]: value });
      setRows(prev => prev.map(row =>
        row._id === id ? { ...row, [field]: value } : row
      ));
    } catch (err) {
      const msg = err.response?.data?.message || 'Save failed';
      showToast(msg, 'error');
      fetchRows();
    } finally {
      setSaving(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleDeleteRow = async (id) => {
    setContextMenu(null);
    if (!window.confirm('Delete this row?')) return;
    try {
      await scheduleApi.remove(id);
      setRows(prev => prev.filter(row => row._id !== id));
      showToast('Row deleted');
    } catch {
      showToast('Failed to delete row', 'error');
    }
  };

  const handleRowRightClick = (e, rowIndex) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, rowIndex });
  };

  const handleDateValidation = (id, field, value, relatedField, errorMsg) => {
    // Find the current row
    const row = rows.find(r => r._id === id);
    if (row && value && row[relatedField]) {
      // For "End" fields: end must be > start
      // For "Start" fields: start must be < end
      const isEndField = field.toLowerCase().includes('end');
      if (isEndField) {
        // End date should be greater than start date
        if (new Date(value) <= new Date(row[relatedField])) {
          showToast(errorMsg, 'error');
          return false;
        }
      } else {
        // Start date should be less than end date
        if (new Date(value) >= new Date(row[relatedField])) {
          showToast(errorMsg, 'error');
          return false;
        }
      }
    }
    handleUpdateRow(id, field, value);
    return true;
  };

  if (loading) {
    return (
      <div className="rg-loading">
        <div className="rg-spinner" />
        <span>Connecting to database…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rg-error">
        <span className="rg-error-icon">!</span>
        <p>{error}</p>
        <button onClick={fetchRows}>Retry</button>
      </div>
    );
  }

  return (
    <>
      <div className="rg-table-wrap">
        <table className="rg-table">
          <thead>
            <tr>
              <th className="rg-th" style={{ width: 44, textAlign: 'center' }}>#</th>
              <th className="rg-th" style={{ width: 160 }}>Task</th>
              <th className="rg-th" style={{ width: 160 }}>Sub Task</th>
              <th className="rg-th" style={{ width: 130 }}>Planned Start</th>
              <th className="rg-th" style={{ width: 130 }}>Planned End</th>
              <th className="rg-th" style={{ width: 130 }}>Actual Start</th>
              <th className="rg-th" style={{ width: 130 }}>Actual End</th>
              <th className="rg-th" style={{ width: 110 }}>% Complete</th>
              <th className="rg-th" style={{ width: 90, textAlign: 'center' }}>Milestone</th>
              <th className="rg-th rg-th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="rg-empty">
                  <div className="rg-empty-inner">
                    <span className="rg-empty-icon" />
                    <p>No schedule items found.</p>
                    <button className="rg-btn rg-btn-primary" onClick={handleAddRow}>
                      Add first schedule item
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row._id}
                  className={`rg-row ${saving[row._id] ? 'rg-row--saving' : ''}`}
                  onContextMenu={(e) => handleRowRightClick(e, index)}
                >
                  <td className="rg-td rg-row-num">{row.serialNo || index + 1}</td>

                  {/* Task */}
                  <td className="rg-td">
                    <GridCell
                      value={row.task || ''}
                      rowId={row._id}
                      field="task"
                      placeholder="Task name…"
                      onUpdate={handleUpdateRow}
                    />
                  </td>

                  {/* Sub Task */}
                  <td className="rg-td">
                    <GridCell
                      value={row.subTask || ''}
                      rowId={row._id}
                      field="subTask"
                      placeholder="Sub task…"
                      onUpdate={handleUpdateRow}
                    />
                  </td>

                  {/* Planned Start Date */}
                  <td className="rg-td">
                    <DatePickerCell
                      value={row.plannedStartDate || ''}
                      rowId={row._id}
                      field="plannedStartDate"
                      relatedField="plannedEndDate"
                      errorMsg="Planned End Date must be greater than Planned Start Date"
                      onUpdate={handleDateValidation}
                    />
                  </td>

                  {/* Planned End Date */}
                  <td className="rg-td">
                    <DatePickerCell
                      value={row.plannedEndDate || ''}
                      rowId={row._id}
                      field="plannedEndDate"
                      relatedField="plannedStartDate"
                      errorMsg="Planned End Date must be greater than Planned Start Date"
                      onUpdate={handleDateValidation}
                    />
                  </td>

                  {/* Actual Start Date */}
                  <td className="rg-td">
                    <DatePickerCell
                      value={row.actualStartDate || ''}
                      rowId={row._id}
                      field="actualStartDate"
                      relatedField="actualEndDate"
                      errorMsg="Actual End Date must be greater than Actual Start Date"
                      onUpdate={handleDateValidation}
                    />
                  </td>

                  {/* Actual End Date */}
                  <td className="rg-td">
                    <DatePickerCell
                      value={row.actualEndDate || ''}
                      rowId={row._id}
                      field="actualEndDate"
                      relatedField="actualStartDate"
                      errorMsg="Actual End Date must be greater than Actual Start Date"
                      onUpdate={handleDateValidation}
                    />
                  </td>

                  {/* Percentage */}
                  <td className="rg-td">
                    <PercentageCell
                      value={row.percentage}
                      rowId={row._id}
                      onUpdate={handleUpdateRow}
                    />
                  </td>

                  {/* Milestone Checkbox */}
                  <td className="rg-td" style={{ textAlign: 'center' }}>
                    <div className="rg-checkbox-wrapper">
                      <input
                        type="checkbox"
                        className="rg-checkbox"
                        checked={!!row.milestone}
                        onChange={() => handleUpdateRow(row._id, 'milestone', !row.milestone)}
                      />
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="rg-td rg-td-actions">
                    <div className="rg-actions">
                      <button
                        className="rg-icon-btn rg-icon-btn--insert"
                        title="Insert row below"
                        onClick={() => handleInsertAfter(index)}
                      >
                        +
                      </button>
                      <button
                        className="rg-icon-btn rg-icon-btn--delete"
                        title="Delete row"
                        onClick={() => handleDeleteRow(row._id)}
                      >
                        X
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {rows.length > 0 && (
        <div className="rg-bottom-bar">
          <button className="rg-add-row-btn" onClick={handleAddRow}>
            <span>+</span> Add schedule item
          </button>
        </div>
      )}

      {contextMenu && (
        <div
          className="rg-context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          ref={menuRef}
        >
          <button onClick={() => handleInsertBefore(contextMenu.rowIndex)}>
            Insert row above
          </button>
          <button onClick={() => handleInsertAfter(contextMenu.rowIndex)}>
            Insert row below
          </button>
          <div className="rg-menu-divider" />
          <button
            className="rg-menu-danger"
            onClick={() => handleDeleteRow(rows[contextMenu.rowIndex]._id)}
          >
            Delete row
          </button>
        </div>
      )}

      {toast && (
        <div className={`rg-toast rg-toast--${toast.type}`}>{toast.msg}</div>
      )}
    </>
  );
}

/* ───────────────────────────────────────────────────────────── */

function DatePickerCell({ value, rowId, field, relatedField, errorMsg, onUpdate }) {
  const hiddenInputRef = useRef(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  };

  const handleTriggerClick = () => {
    if (hiddenInputRef.current) {
      if (typeof hiddenInputRef.current.showPicker === 'function') {
        hiddenInputRef.current.showPicker();
      } else {
        hiddenInputRef.current.focus();
        hiddenInputRef.current.click();
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleTriggerClick();
    }
  };

  const handleDateChange = (e) => {
    const newVal = e.target.value;
    if (newVal !== value) {
      onUpdate(rowId, field, newVal, relatedField, errorMsg);
    }
  };

  const displayText = formatDate(value);

  return (
    <div
      className="rg-date-trigger"
      onClick={handleTriggerClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      title="Pick a date"
    >
      <input
        ref={hiddenInputRef}
        type="date"
        value={value || ''}
        onChange={handleDateChange}
        className="rg-date-hidden-input"
        aria-hidden="true"
        tabIndex={-1}
      />
      <span className={`rg-date-display ${value ? 'rg-date-display--has' : ''}`}>
        {displayText || 'Select date'}
      </span>
      <span className="rg-date-icon">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1.5" y="3" width="13" height="11.5" rx="1.5" />
          <line x1="1.5" y1="6.5" x2="14.5" y2="6.5" />
          <line x1="5" y1="1.5" x2="5" y2="4" />
          <line x1="11" y1="1.5" x2="11" y2="4" />
        </svg>
      </span>
    </div>
  );
}

function GridCell({ value, field, rowId, placeholder, onUpdate }) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleBlur = () => {
    if (localValue !== value) {
      onUpdate(rowId, field, localValue);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
    }
    if (e.key === 'Escape') {
      setLocalValue(value);
      e.target.blur();
    }
  };

  return (
    <input
      className="rg-input"
      type="text"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder || '—'}
    />
  );
}

function PercentageCell({ value, rowId, onUpdate }) {
  const [localValue, setLocalValue] = useState(value ?? 0);

  useEffect(() => {
    setLocalValue(value ?? 0);
  }, [value]);

  const handleBlur = () => {
    const parsed = parseFloat(localValue) || 0;
    if (parsed > 100) {
      // Show error toast - will be handled by parent
      onUpdate(rowId, 'percentage', 100);
      setLocalValue(100);
      return;
    }
    if (parsed !== (value ?? 0)) {
      onUpdate(rowId, 'percentage', parsed);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
    }
    if (e.key === 'Escape') {
      setLocalValue(value ?? 0);
      e.target.blur();
    }
  };

  const handleChange = (e) => {
    const val = e.target.value;
    // Clamp to max 100
    if (parseFloat(val) > 100) {
      setLocalValue(100);
    } else {
      setLocalValue(val);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <input
        className="rg-input"
        type="number"
        min="0"
        max="100"
        step="0.01"
        value={localValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        style={{ textAlign: 'right' }}
        placeholder="0"
      />
      <span style={{ color: 'var(--text-3)', fontSize: 13, fontWeight: 500 }}>%</span>
    </div>
  );
}
