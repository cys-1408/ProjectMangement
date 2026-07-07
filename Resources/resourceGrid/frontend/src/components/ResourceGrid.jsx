import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, TextField, Typography, Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Snackbar, Alert, Menu, MenuItem, Divider, Tooltip, CircularProgress, Checkbox } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, FileUpload as FileUploadIcon, Undo as UndoIcon, Redo as RedoIcon, ContentCopy as CopyIcon } from '@mui/icons-material';
import axios from 'axios';
import { getAllResources, createResource, insertResource, updateCell, deleteResource } from '../services/api';
import { exportResources } from '../services/exportService';
import { useHistory } from '../../../../shared-config/hooks/useHistory';
import { useDragDrop } from '../../../../shared-config/hooks/useDragDrop';
import { useBulkSelect } from '../../../../shared-config/hooks/useBulkSelect';
import { useImport } from '../../../../shared-config/hooks/useImport';

const COLS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const FEATURES_API = 'http://localhost:5006/api/features';

function getTotalHours(row) {
  let total = 0;
  for (let c = 1; c <= 12; c++) {
    const val = row.columns?.[String(c)];
    const num = parseFloat(val);
    if (!isNaN(num)) total += num;
  }
  return total;
}

function getCost(row) {
  const rate = parseFloat(row.rate) || 0;
  return getTotalHours(row) * rate;
}

export default function ResourceGrid({ projectName, version }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [error, setError] = useState(null);
  const [contextAnchor, setContextAnchor] = useState(null);
  const [contextIndex, setContextIndex] = useState(null);
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  const [hoursValue, setHoursValue] = useState('');
  const [exporting, setExporting] = useState(false);

  const showToast = (msg, severity = 'success') => setToast({ open: true, msg, severity });

  const { pushEdit, undo, redo, canUndo, canRedo, undoCount } = useHistory(rows, setRows);
  const { getDragHandlers } = useDragDrop(rows, (newRows) => { setRows(newRows); showToast('Row reordered'); });

  const handleBulkDelete = async (ids) => {
    try { for (const id of ids) await deleteResource(id); setRows(prev => prev.filter(r => !ids.includes(r._id))); showToast(`${ids.length} row${ids.length > 1 ? 's' : ''} deleted`); }
    catch { showToast('Failed to delete rows', 'error'); }
  };

  const handleBulkCopy = async (selectedRows) => {
    try {
      for (const row of selectedRows) await createResource({ resourceName: row.resourceName, columns: { ...row.columns }, rate: row.rate, projectName, version });
      const { data } = await getAllResources(projectName, version); setRows(data);
      showToast(`${selectedRows.length} row${selectedRows.length > 1 ? 's' : ''} copied`);
    } catch { showToast('Failed to copy rows', 'error'); }
  };

  const { selectedIds, selectedCount, isAllSelected, toggleSelect, selectAll, clearSelection, bulkDelete, bulkCopy } = useBulkSelect(rows, { onDelete: handleBulkDelete, onCopy: handleBulkCopy });

  const handleImport = async (importedRows) => {
    try {
      for (const row of importedRows) {
        const columns = {};
        // Map month columns 1-12 from imported row
        for (let i = 1; i <= 12; i++) {
          const val = row[String(i)];
          if (val !== undefined && val !== null && val !== '') {
            columns[String(i)] = String(val);
          }
        }
        await createResource({ resourceName: row['Resource Name'] || '', columns, rate: row['Rate'] || '', projectName, version });
      }
      const { data } = await getAllResources(projectName, version); setRows(data);
      showToast(`${importedRows.length} row${importedRows.length > 1 ? 's' : ''} imported`);
    } catch (err) { console.error(err); showToast('Import failed', 'error'); }
  };

  const { triggerImport, importing, importInputProps } = useImport({ onImport: handleImport });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getAllResources(projectName, version);
      setRows(data);
      if (projectName && version) {
        try {
          const featuresRes = await axios.get(FEATURES_API, { params: { projectName, version } });
          const features = featuresRes.data;
          const total = features.reduce((sum, f) => { const hrs = parseFloat(f.effortsHours); return sum + (isNaN(hrs) ? 0 : hrs); }, 0);
          setHoursValue(total > 0 ? String(total) : '');
        } catch {}
      }
    } catch { setError('Failed to load data. Is the backend running?'); }
    finally { setLoading(false); }
  }, [projectName, version]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAddRow = async () => {
    try {
      const { data } = await createResource({ resourceName: '', columns: {}, projectName, version });
      setRows(prev => [...prev, data]);
      showToast('Row added');
    } catch { showToast('Failed to add row', 'error');
    }
  };

  const handleInsertAfter = async (afterIndex) => {
    setContextAnchor(null);
    try {
      await insertResource({ afterIndex, resourceName: '', columns: {}, projectName, version });
      const updated = await getAllResources(projectName, version);
      setRows(updated.data);
      showToast('Row inserted');
    } catch { showToast('Failed to insert row', 'error'); }
  };

  const handleInsertBefore = (rowIndex) => handleInsertAfter(rowIndex - 1);

  const handleDeleteRow = async (id) => {
    setContextAnchor(null);
    if (!window.confirm('Delete this row?')) return;
    try {
      await deleteResource(id);
      setRows(prev => prev.filter(r => r._id !== id));
      showToast('Row deleted');
    } catch { showToast('Failed to delete row', 'error'); }
  };

  const handleCellBlur = async (id, col, value) => {
    setSaving(prev => ({ ...prev, [id]: true }));
    const prevRow = rows.find(r => r._id === id);
    const prevVal = col === 'resourceName' ? prevRow?.resourceName : col === 'rate' ? prevRow?.rate : prevRow?.columns?.[col] || '';
    if (value !== prevVal) pushEdit(id, col, prevVal);
    try {
      await updateCell(id, col, value);
      setRows(prev => prev.map(r => {
        if (r._id !== id) return r;
        if (col === 'resourceName') return { ...r, resourceName: value };
        if (col === 'rate') return { ...r, rate: value };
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

  const getCellValue = (row, col) => {
    if (!row.columns || typeof row.columns !== 'object') return '';
    return row.columns[col] ?? '';
  };

  const totalHoursSum = rows.reduce((sum, r) => sum + getTotalHours(r), 0);
  const totalCostSum = rows.reduce((sum, r) => sum + getCost(r), 0);

  if (loading) return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}>
      <CircularProgress /> <Typography color="text.secondary">Connecting to database…</Typography>
    </Box>
  );
  if (error) return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}>
      <Typography color="error">!</Typography><Typography color="text.secondary">{error}</Typography>
      <Button variant="contained" onClick={loadData}>Retry</Button>
    </Box>
  );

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
          <>
            <Typography variant="caption" color="primary" sx={{ fontWeight: 600 }}>{selectedCount} selected</Typography>
            <IconButton size="small" color="error" onClick={bulkDelete}><DeleteIcon fontSize="small" /></IconButton>
            <IconButton size="small" onClick={bulkCopy}><CopyIcon fontSize="small" /></IconButton>
            <Button size="small" onClick={clearSelection}>Clear</Button>
          </>
        )}
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, bgcolor: 'rgba(120,100,255,0.06)', border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5, minWidth: 160 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.08em' }}>Total Hours (from Features)</Typography>
          <TextField size="small" value={hoursValue} slotProps={{ input: { readOnly: true } }} placeholder="—" sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.875rem', fontWeight: 600 } }} />
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, bgcolor: 'rgba(120,100,255,0.06)', border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5, minWidth: 160 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.08em' }}>Total Resource Hours</Typography>
          <Typography variant="h5">{totalHoursSum > 0 ? totalHoursSum.toFixed(1) : '—'}</Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, bgcolor: 'rgba(120,100,255,0.06)', border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5, minWidth: 160 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.08em' }}>Total Cost</Typography>
          <Typography variant="h5" sx={{ background: 'linear-gradient(135deg, #7c73ff 0%, #a060ff 50%, #c070ff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{totalCostSum > 0 ? `$${totalCostSum.toFixed(2)}` : '—'}</Typography>
        </Box>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'rgba(120,100,255,0.06)' }}>
        <Table sx={{ minWidth: 1200, tableLayout: 'fixed' }}>
          <TableHead><TableRow>
            <TableCell align="center" sx={{ width: 36 }}><Checkbox size="small" checked={isAllSelected} indeterminate={selectedCount > 0 && !isAllSelected} onChange={selectAll} /></TableCell>
            <TableCell sx={{ width: 170 }}>Resource Name</TableCell>
            {COLS.map(c => <TableCell key={c} align="center" sx={{ width: 72 }}>{c}</TableCell>)}
            <TableCell align="center" sx={{ width: 80, color: 'primary.main' }}>Total Hrs</TableCell>
            <TableCell align="center" sx={{ width: 80 }}>Rate</TableCell>
            <TableCell align="center" sx={{ width: 100, color: 'primary.main' }}>Cost</TableCell>
            <TableCell align="center" sx={{ width: 80 }}>Actions</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={18} align="center" sx={{ py: 8 }}><Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}><Typography color="text.secondary">No resources yet.</Typography><Button variant="contained" color="primary" onClick={handleAddRow}>Add first resource</Button></Box></TableCell></TableRow>
            ) : (
              rows.map((row, rowIndex) => {
                const totalHrs = getTotalHours(row);
                const cost = getCost(row);
                return (
                  <TableRow key={row._id} hover {...getDragHandlers(row._id)} sx={{ opacity: saving[row._id] ? 0.4 : 1 }} onContextMenu={(e) => handleContextMenu(e, rowIndex)}>
                    <TableCell align="center"><Checkbox size="small" checked={selectedIds.has(row._id)} onChange={() => toggleSelect(row._id)} onClick={(e) => e.stopPropagation()} /></TableCell>
                    <TableCell sx={{ bgcolor: 'rgba(120,100,255,0.04)' }}>
                      <TextField size="small" variant="outlined" defaultValue={row.resourceName || ''} placeholder="Resource name…" onBlur={(e) => handleCellBlur(row._id, 'resourceName', e.target.value)} fullWidth />
                    </TableCell>
                    {COLS.map(col => (
                      <TableCell key={col} sx={{ p: '4px 4px' }}>
                        <TextField size="small" variant="outlined" defaultValue={getCellValue(row, col)} placeholder="—" onBlur={(e) => handleCellBlur(row._id, col, e.target.value)} sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.75rem', textAlign: 'center' } }} />
                      </TableCell>
                    ))}
                    <TableCell align="center"><Typography variant="body2" sx={{ fontFamily: 'monospace', color: totalHrs > 0 ? 'primary.main' : 'text.disabled', fontWeight: totalHrs > 0 ? 700 : 400 }}>{totalHrs > 0 ? totalHrs.toFixed(1) : '—'}</Typography></TableCell>
                    <TableCell align="center"><TextField size="small" variant="outlined" defaultValue={row.rate || ''} placeholder="$/hr" onBlur={(e) => handleCellBlur(row._id, 'rate', e.target.value)} sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.75rem', textAlign: 'center' } }} /></TableCell>
                    <TableCell align="center"><Typography variant="body2" sx={{ fontFamily: 'monospace', color: cost > 0 ? 'primary.main' : 'text.disabled', fontWeight: cost > 0 ? 700 : 400 }}>{cost > 0 ? `$${cost.toFixed(2)}` : '—'}</Typography></TableCell>
                    <TableCell align="center"><Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                      <Tooltip title="Insert row below"><IconButton size="small" onClick={() => handleInsertAfter(rowIndex)}><AddIcon fontSize="small" /></IconButton></Tooltip>
                      <Tooltip title="Delete row"><IconButton size="small" color="error" onClick={() => handleDeleteRow(row._id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    </Box></TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {rows.length > 0 && (<Box sx={{ mt: 2 }}><Button startIcon={<AddIcon />} variant="outlined" color="primary" onClick={handleAddRow} sx={{ borderStyle: 'dashed' }}>Add row</Button></Box>)}
      <Menu anchorEl={contextAnchor} open={Boolean(contextAnchor)} onClose={() => setContextAnchor(null)}>
        <MenuItem onClick={() => handleInsertBefore(contextIndex)}>Insert row above</MenuItem>
        <MenuItem onClick={() => handleInsertAfter(contextIndex)}>Insert row below</MenuItem>
        <Divider /><MenuItem onClick={() => handleDeleteRow(rows[contextIndex]?._id)} sx={{ color: 'error.main' }}>Delete row</MenuItem>
      </Menu>
      <Snackbar open={toast.open} autoHideDuration={2500} onClose={() => setToast(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={toast.severity} variant="filled" sx={{ fontWeight: 600 }}>{toast.msg}</Alert></Snackbar>
    </>
  );
}
