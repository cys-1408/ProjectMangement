import React, { useState, useEffect, useCallback } from 'react';
import { Box, TextField, Typography, Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Snackbar, Alert, Menu, MenuItem, Divider, Tooltip, CircularProgress, Checkbox } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, FileUpload as FileUploadIcon, Undo as UndoIcon, Redo as RedoIcon, ContentCopy as CopyIcon, CalendarMonth as CalendarIcon } from '@mui/icons-material';
import scheduleApi from '../services/scheduleApi';
import { useHistory } from '../../../../shared-config/hooks/useHistory';
import { useDragDrop } from '../../../../shared-config/hooks/useDragDrop';
import { useBulkSelect } from '../../../../shared-config/hooks/useBulkSelect';
import { useImport } from '../../../../shared-config/hooks/useImport';

export default function ProjectSchedulePage({ projectName, version }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [error, setError] = useState(null);
  const [contextAnchor, setContextAnchor] = useState(null);
  const [contextIndex, setContextIndex] = useState(null);
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  const showToast = (msg, severity = 'success') => setToast({ open: true, msg, severity });

  const { pushEdit, undo, redo, canUndo, canRedo, undoCount } = useHistory(rows, setRows);
  const { getDragHandlers } = useDragDrop(rows, (newRows) => { setRows(newRows); });

  const handleBulkDelete = async (ids) => {
    try { for (const id of ids) await scheduleApi.remove(id); setRows(prev => prev.filter(r => !ids.includes(r._id))); showToast(`${ids.length} row${ids.length > 1 ? 's' : ''} deleted`); }
    catch { showToast('Failed to delete rows', 'error'); }
  };
  const handleBulkCopy = async (selectedRows) => {
    try { for (const row of selectedRows) await scheduleApi.create(projectName, version, { task: row.task, subTask: row.subTask, plannedStartDate: row.plannedStartDate, plannedEndDate: row.plannedEndDate, actualStartDate: row.actualStartDate, actualEndDate: row.actualEndDate, percentage: row.percentage, milestone: row.milestone }); const data = await scheduleApi.getAll(projectName, version); setRows(data); showToast(`${selectedRows.length} row${selectedRows.length > 1 ? 's' : ''} copied`); }
    catch { showToast('Failed to copy rows', 'error'); }
  };
  const { selectedIds, selectedCount, isAllSelected, toggleSelect, selectAll, clearSelection, bulkDelete, bulkCopy } = useBulkSelect(rows, { onDelete: handleBulkDelete, onCopy: handleBulkCopy });

  const handleImport = async (importedRows) => {
    try { for (const row of importedRows) await scheduleApi.create(projectName, version, { task: row['Task'] || row.task || '', subTask: row['Sub Task'] || row.subTask || '', plannedStartDate: row['Planned Start'] || row.plannedStartDate || '', plannedEndDate: row['Planned End'] || row.plannedEndDate || '', actualStartDate: row['Actual Start'] || row.actualStartDate || '', actualEndDate: row['Actual End'] || row.actualEndDate || '', percentage: parseFloat(row['% Complete'] || row.percentage) || 0, milestone: row['Milestone'] === 'true' || row.milestone === true }); const data = await scheduleApi.getAll(projectName, version); setRows(data); showToast(`${importedRows.length} row${importedRows.length > 1 ? 's' : ''} imported`); }
    catch { showToast('Import failed', 'error'); }
  };
  const { triggerImport, importing, importInputProps } = useImport({ onImport: handleImport });

  const fetchRows = useCallback(async () => {
    try { setLoading(true); const data = await scheduleApi.getAll(projectName, version); setRows(data); setError(null); }
    catch { setError('Failed to load grid data. Is the backend running?'); }
    finally { setLoading(false); }
  }, [projectName, version]);
  useEffect(() => { fetchRows(); }, [fetchRows]);

  const handleAddRow = async () => {
    try { const newRow = await scheduleApi.create(projectName, version, { task: '', subTask: '', plannedStartDate: '', plannedEndDate: '', actualStartDate: '', actualEndDate: '', percentage: 0, milestone: false }); setRows(prev => [...prev, newRow]); showToast('Row added'); }
    catch { showToast('Failed to add row', 'error'); }
  };
  const handleInsertAfter = async (afterIndex) => {
    setContextAnchor(null);
    try { await scheduleApi.create(projectName, version, { task: '', subTask: '', plannedStartDate: '', plannedEndDate: '', actualStartDate: '', actualEndDate: '', percentage: 0, milestone: false }); const data = await scheduleApi.getAll(projectName, version); setRows(data); showToast('Row inserted'); }
    catch { showToast('Failed to insert row', 'error'); }
  };
  const handleInsertBefore = (rowIndex) => handleInsertAfter(rowIndex - 1);
  const handleUpdateRow = async (id, field, value) => {
    setSaving(prev => ({ ...prev, [id]: true }));
    pushEdit(id, field, rows.find(r => r._id === id)?.[field] ?? '');
    try { await scheduleApi.update(id, { [field]: value }); setRows(prev => prev.map(row => row._id === id ? { ...row, [field]: value } : row)); }
    catch { showToast('Save failed', 'error'); fetchRows(); }
    finally { setSaving(prev => ({ ...prev, [id]: false })); }
  };
  const handleDeleteRow = async (id) => {
    setContextAnchor(null); if (!window.confirm('Delete this row?')) return;
    try { await scheduleApi.remove(id); setRows(prev => prev.filter(row => row._id !== id)); showToast('Row deleted'); }
    catch { showToast('Failed to delete row', 'error'); }
  };
  const handleContextMenu = (e, rowIndex) => { e.preventDefault(); setContextIndex(rowIndex); setContextAnchor(e.currentTarget); };

  if (loading) return <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 8, justifyContent: 'center' }}><CircularProgress /><Typography color="text.secondary">Connecting to database…</Typography></Box>;
  if (error) return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}><Box sx={{ width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', bgcolor: 'error.main', color: '#fff' }}>!</Box><Typography color="text.secondary">{error}</Typography><Button variant="contained" onClick={fetchRows}>Retry</Button></Box>;

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={handleAddRow}>Add</Button>
        <Button size="small" variant="outlined" startIcon={<FileUploadIcon />} onClick={triggerImport} disabled={importing}>{importing ? 'Importing…' : 'Import'}</Button>
        <input {...importInputProps} />
        <Box sx={{ flex: 1 }} />
        <Tooltip title={`Undo (${undoCount})`}><span><IconButton size="small" onClick={undo} disabled={!canUndo}><UndoIcon fontSize="small" /></IconButton></span></Tooltip>
        <Tooltip title="Redo"><span><IconButton size="small" onClick={redo} disabled={!canRedo}><RedoIcon fontSize="small" /></IconButton></span></Tooltip>
        {selectedCount > 0 && (
          <><Typography variant="caption" color="primary" sx={{ fontWeight: 600 }}>{selectedCount} selected</Typography>
          <IconButton size="small" color="error" onClick={bulkDelete}><DeleteIcon fontSize="small" /></IconButton>
          <IconButton size="small" onClick={bulkCopy}><CopyIcon fontSize="small" /></IconButton>
          <Button size="small" onClick={clearSelection}>Clear</Button></>
        )}
      </Box>
      <TableContainer component={Paper} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'rgba(120,100,255,0.06)' }}>
        <Table><TableHead><TableRow>
          <TableCell align="center" sx={{ width: 36 }}><Checkbox size="small" checked={isAllSelected} indeterminate={selectedCount > 0 && !isAllSelected} onChange={selectAll} /></TableCell>
          <TableCell sx={{ width: 160 }}>Task</TableCell>
          <TableCell sx={{ width: 160 }}>Sub Task</TableCell>
          <TableCell sx={{ width: 130 }}>Planned Start</TableCell>
          <TableCell sx={{ width: 130 }}>Planned End</TableCell>
          <TableCell sx={{ width: 130 }}>Actual Start</TableCell>
          <TableCell sx={{ width: 130 }}>Actual End</TableCell>
          <TableCell sx={{ width: 110 }}>% Complete</TableCell>
          <TableCell align="center" sx={{ width: 90 }}>Milestone</TableCell>
          <TableCell align="center" sx={{ width: 80 }}>Actions</TableCell>
        </TableRow></TableHead>
          <TableBody>
            {rows.length === 0 ? (<TableRow><TableCell colSpan={10} align="center" sx={{ py: 8 }}><Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}><Typography color="text.secondary">No schedule items found.</Typography><Button variant="contained" color="primary" onClick={handleAddRow}>Add first schedule item</Button></Box></TableCell></TableRow>
            ) : (rows.map((row, index) => (
              <TableRow key={row._id} hover {...getDragHandlers(row._id)} sx={{ opacity: saving[row._id] ? 0.4 : 1 }} onContextMenu={(e) => handleContextMenu(e, index)}>
                <TableCell align="center"><Checkbox size="small" checked={selectedIds.has(row._id)} onChange={() => toggleSelect(row._id)} onClick={(e) => e.stopPropagation()} /></TableCell>
                <TableCell><GridCell value={row.task || ''} rowId={row._id} field="task" placeholder="Task name…" onUpdate={handleUpdateRow} /></TableCell>
                <TableCell><GridCell value={row.subTask || ''} rowId={row._id} field="subTask" placeholder="Sub task…" onUpdate={handleUpdateRow} /></TableCell>
                <TableCell><DatePickerCell value={row.plannedStartDate || ''} rowId={row._id} field="plannedStartDate" onUpdate={handleUpdateRow} /></TableCell>
                <TableCell><DatePickerCell value={row.plannedEndDate || ''} rowId={row._id} field="plannedEndDate" onUpdate={handleUpdateRow} /></TableCell>
                <TableCell><DatePickerCell value={row.actualStartDate || ''} rowId={row._id} field="actualStartDate" onUpdate={handleUpdateRow} /></TableCell>
                <TableCell><DatePickerCell value={row.actualEndDate || ''} rowId={row._id} field="actualEndDate" onUpdate={handleUpdateRow} /></TableCell>
                <TableCell><PercentageCell value={row.percentage} rowId={row._id} onUpdate={handleUpdateRow} /></TableCell>
                <TableCell align="center"><Checkbox checked={!!row.milestone} onChange={() => handleUpdateRow(row._id, 'milestone', !row.milestone)} /></TableCell>
                <TableCell align="center"><Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                  <Tooltip title="Insert"><IconButton size="small" onClick={() => handleInsertAfter(index)}><AddIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDeleteRow(row._id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                </Box></TableCell>
              </TableRow>
            )))}
          </TableBody>
        </Table>
      </TableContainer>
      {rows.length > 0 && <Box sx={{ mt: 2 }}><Button startIcon={<AddIcon />} variant="outlined" color="primary" onClick={handleAddRow} sx={{ borderStyle: 'dashed' }}>Add schedule item</Button></Box>}
      <Menu anchorEl={contextAnchor} open={Boolean(contextAnchor)} onClose={() => setContextAnchor(null)}>
        <MenuItem onClick={() => handleInsertBefore(contextIndex)}>Insert row above</MenuItem>
        <MenuItem onClick={() => handleInsertAfter(contextIndex)}>Insert row below</MenuItem>
        <Divider /><MenuItem onClick={() => handleDeleteRow(rows[contextIndex]?._id)} sx={{ color: 'error.main' }}>Delete row</MenuItem>
      </Menu>
      <Snackbar open={toast.open} autoHideDuration={2500} onClose={() => setToast(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={toast.severity} variant="filled" sx={{ fontWeight: 600 }}>{toast.msg}</Alert></Snackbar>
    </>
  );
}

function GridCell({ value, field, rowId, placeholder, onUpdate }) {
  const [localValue, setLocalValue] = useState(value);
  useEffect(() => { setLocalValue(value); }, [value]);
  const handleBlur = () => { if (localValue !== value) onUpdate(rowId, field, localValue); };
  const handleKeyDown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } if (e.key === 'Escape') { setLocalValue(value); e.target.blur(); } };
  return <TextField size="small" variant="outlined" value={localValue} onChange={(e) => setLocalValue(e.target.value)} onBlur={handleBlur} onKeyDown={handleKeyDown} placeholder={placeholder || '—'} fullWidth />;
}

function DatePickerCell({ value, rowId, field, onUpdate }) {
  const inputRef = React.useRef(null);
  const formatDate = (dateStr) => { if (!dateStr) return ''; return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: 'pointer' }} onClick={() => inputRef.current?.showPicker?.() || inputRef.current?.click()}>
      <input ref={inputRef} type="date" value={value || ''} onChange={(e) => { if (e.target.value !== value) onUpdate(rowId, field, e.target.value); }} style={{ display: 'none' }} />
      <Typography variant="body2" sx={{ flex: 1, color: value ? 'text.primary' : 'text.disabled' }}>{formatDate(value) || 'Select date'}</Typography>
      <CalendarIcon fontSize="small" color="disabled" />
    </Box>
  );
}

function PercentageCell({ value, rowId, onUpdate }) {
  const [localValue, setLocalValue] = useState(value ?? 0);
  useEffect(() => { setLocalValue(value ?? 0); }, [value]);
  const handleBlur = () => { const parsed = parseFloat(localValue) || 0; if (parsed !== (value ?? 0)) onUpdate(rowId, 'percentage', Math.min(parsed, 100)); };
  const handleKeyDown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } if (e.key === 'Escape') { setLocalValue(value ?? 0); e.target.blur(); } };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <TextField size="small" variant="outlined" type="number" value={localValue} onChange={(e) => setLocalValue(Math.min(parseFloat(e.target.value) || 0, 100))} onBlur={handleBlur} onKeyDown={handleKeyDown} sx={{ '& .MuiOutlinedInput-root': { textAlign: 'right', fontSize: '0.75rem' } }} slotProps={{ htmlInput: { min: 0, max: 100, step: 0.01 } }} />
      <Typography variant="caption" color="text.disabled">%</Typography>
    </Box>
  );
}
