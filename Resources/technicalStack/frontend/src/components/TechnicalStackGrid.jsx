import React, { useState, useEffect, useCallback } from 'react';
import { Box, TextField, Typography, Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Snackbar, Alert, Menu, MenuItem, Divider, Tooltip, CircularProgress, Checkbox } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, FileUpload as FileUploadIcon, Undo as UndoIcon, Redo as RedoIcon, ContentCopy as CopyIcon } from '@mui/icons-material';
import { gridService } from '../services/api';
import { useHistory } from '../../../../shared-config/hooks/useHistory';
import { useDragDrop } from '../../../../shared-config/hooks/useDragDrop';
import { useBulkSelect } from '../../../../shared-config/hooks/useBulkSelect';
import { useImport } from '../../../../shared-config/hooks/useImport';

const INITIAL_COLUMNS = ['Technical Stack', 'Version', 'Description', 'Proficiency'];

export default function TechnicalStackGrid({ projectName, version }) {
  const GRID_NAME = (projectName && version) ? `Technical Stack - ${projectName}/${version}` : 'Technical Stack';
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contextAnchor, setContextAnchor] = useState(null);
  const [contextIndex, setContextIndex] = useState(null);
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  const showToast = (msg, severity = 'success') => setToast({ open: true, msg, severity });

  const { pushEdit, undo, redo, canUndo, canRedo, undoCount } = useHistory(rows, setRows);
  const { getDragHandlers } = useDragDrop(rows, (newRows, sourceId, targetId) => {
    setRows(newRows);
    showToast('Row reordered');
  });

  const handleBulkDelete = async (ids) => {
    try {
      for (const id of ids) await gridService.deleteRow(id);
      setRows(prev => prev.filter(r => !ids.includes(r._id)));
      showToast(`${ids.length} row${ids.length > 1 ? 's' : ''} deleted`);
    } catch { showToast('Failed to delete rows', 'error'); }
  };

  const handleBulkCopy = async (selectedRows) => {
    try {
      for (const row of selectedRows) {
        await gridService.addRow(GRID_NAME, { ...row.data });
      }
      const data = await gridService.getRows(GRID_NAME);
      setRows(data);
      showToast(`${selectedRows.length} row${selectedRows.length > 1 ? 's' : ''} copied`);
    } catch { showToast('Failed to copy rows', 'error'); }
  };

  const { selectedIds, selectedCount, isAllSelected, toggleSelect, selectAll, clearSelection, bulkDelete, bulkCopy } = useBulkSelect(rows, { onDelete: handleBulkDelete, onCopy: handleBulkCopy });

  const handleImport = async (importedRows) => {
    try {
      for (const row of importedRows) {
        await gridService.addRow(GRID_NAME, row);
      }
      const data = await gridService.getRows(GRID_NAME);
      setRows(data);
      showToast(`${importedRows.length} row${importedRows.length > 1 ? 's' : ''} imported`);
    } catch { showToast('Import failed', 'error'); }
  };

  const { triggerImport, importing, importInputProps } = useImport({ onImport: handleImport });

  const fetchRows = useCallback(async () => {
    try { setLoading(true); const data = await gridService.getRows(GRID_NAME); setRows(data); setError(null); }
    catch { setError('Failed to load grid data. Is the backend running?'); }
    finally { setLoading(false); }
  }, [GRID_NAME]);
  useEffect(() => { fetchRows(); }, [fetchRows]);

  const handleAddRow = async () => {
    try {
      const emptyData = INITIAL_COLUMNS.reduce((acc, col) => { acc[col] = ''; return acc; }, {});
      const newRow = await gridService.addRow(GRID_NAME, emptyData);
      setRows(prev => [...prev, newRow]);
      showToast('Row added');
    } catch { showToast('Failed to add row', 'error'); }
  };

  const handleCellBlur = async (id, col, value) => {
    const prevVal = rows.find(r => r._id === id)?.data?.[col] || '';
    if (value === prevVal) return;
    pushEdit(id, `data.${col}`, prevVal);
    try {
      const updatedData = { ...rows.find(r => r._id === id).data, [col]: value };
      const updatedRow = await gridService.updateRow(id, updatedData);
      setRows(prev => prev.map(row => (row._id === id ? updatedRow : row)));
    } catch { showToast('Save failed', 'error'); fetchRows(); }
  };

  const handleDeleteRow = async (id) => {
    setContextAnchor(null);
    if (!window.confirm('Delete this row?')) return;
    try { await gridService.deleteRow(id); setRows(prev => prev.filter(row => row._id !== id)); showToast('Row deleted'); }
    catch { showToast('Failed to delete row', 'error'); }
  };

  const handleInsertAfter = async (afterIndex) => {
    setContextAnchor(null);
    try {
      const emptyData = INITIAL_COLUMNS.reduce((acc, col) => { acc[col] = ''; return acc; }, {});
      await gridService.addRow(GRID_NAME, emptyData);
      const data = await gridService.getRows(GRID_NAME);
      setRows(data);
      showToast('Row inserted');
    } catch { showToast('Failed to insert row', 'error'); }
  };

  const handleInsertBefore = (rowIndex) => handleInsertAfter(rowIndex - 1);
  const handleContextMenu = (e, rowIndex) => { e.preventDefault(); setContextIndex(rowIndex); setContextAnchor(e.currentTarget); };

  if (loading) return <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 8, justifyContent: 'center' }}><CircularProgress /><Typography color="text.secondary">Connecting to database…</Typography></Box>;
  if (error) return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}><Box sx={{ width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', bgcolor: 'error.main', color: '#fff' }}>!</Box><Typography color="text.secondary">{error}</Typography><Button variant="contained" onClick={fetchRows}>Retry</Button></Box>;

  return (
    <>
      {/* Toolbar */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={handleAddRow}>Add</Button>
        <Button size="small" variant="outlined" startIcon={<FileUploadIcon />} onClick={triggerImport} disabled={importing}>
          {importing ? 'Importing…' : 'Import'}
        </Button>
        <input {...importInputProps} />
        <Box sx={{ flex: 1 }} />
        <Tooltip title={`Undo (${undoCount})`}><span><IconButton size="small" onClick={undo} disabled={!canUndo}><UndoIcon fontSize="small" /></IconButton></span></Tooltip>
        <Tooltip title="Redo"><span><IconButton size="small" onClick={redo} disabled={!canRedo}><RedoIcon fontSize="small" /></IconButton></span></Tooltip>
        {selectedCount > 0 && (
          <>
            <Typography variant="caption" color="primary" sx={{ fontWeight: 600 }}>{selectedCount} selected</Typography>
            <Tooltip title="Delete selected"><IconButton size="small" color="error" onClick={bulkDelete}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
            <Tooltip title="Copy selected"><IconButton size="small" onClick={bulkCopy}><CopyIcon fontSize="small" /></IconButton></Tooltip>
            <Button size="small" onClick={clearSelection}>Clear</Button>
          </>
        )}
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'rgba(120,100,255,0.06)' }}>
        <Table><TableHead><TableRow>
          <TableCell align="center" sx={{ width: 36 }}><Checkbox size="small" checked={isAllSelected} indeterminate={selectedCount > 0 && !isAllSelected} onChange={selectAll} /></TableCell>
          {INITIAL_COLUMNS.map(col => <TableCell key={col}>{col}</TableCell>)}
          <TableCell align="center" sx={{ width: 80 }}>Actions</TableCell>
        </TableRow></TableHead>
          <TableBody>
            {rows.length === 0 ? (<TableRow><TableCell colSpan={INITIAL_COLUMNS.length + 2} align="center" sx={{ py: 8 }}><Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}><Typography color="text.secondary">Grid is empty.</Typography><Button variant="contained" color="primary" onClick={handleAddRow}>Add first row</Button></Box></TableCell></TableRow>
            ) : (rows.map((row, rowIndex) => (
              <TableRow key={row._id} hover {...getDragHandlers(row._id)} onContextMenu={(e) => handleContextMenu(e, rowIndex)} sx={{ '&:hover .drag-handle': { opacity: 1 } }}>
                <TableCell align="center"><Checkbox size="small" checked={selectedIds.has(row._id)} onChange={() => toggleSelect(row._id)} onClick={(e) => e.stopPropagation()} /></TableCell>
                {INITIAL_COLUMNS.map(col => (
                  <TableCell key={`${row._id}-${col}`}>
                    <TextField size="small" variant="outlined" defaultValue={row.data?.[col] || ''} placeholder="—" onBlur={(e) => handleCellBlur(row._id, col, e.target.value)} fullWidth />
                  </TableCell>
                ))}
                <TableCell align="center"><Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                  <Tooltip title="Insert"><IconButton size="small" onClick={() => handleInsertAfter(rowIndex)}><AddIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDeleteRow(row._id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                </Box></TableCell>
              </TableRow>
            )))}
          </TableBody>
        </Table>
      </TableContainer>
      {rows.length > 0 && <Box sx={{ mt: 2 }}><Button startIcon={<AddIcon />} variant="outlined" color="primary" onClick={handleAddRow} sx={{ borderStyle: 'dashed' }}>Add row</Button></Box>}
      <Menu anchorEl={contextAnchor} open={Boolean(contextAnchor)} onClose={() => setContextAnchor(null)}>
        <MenuItem onClick={() => handleInsertBefore(contextIndex)}>Insert row above</MenuItem>
        <MenuItem onClick={() => handleInsertAfter(contextIndex)}>Insert row below</MenuItem>
        <Divider /><MenuItem onClick={() => handleDeleteRow(rows[contextIndex]?._id)} sx={{ color: 'error.main' }}>Delete row</MenuItem>
      </Menu>
      <Snackbar open={toast.open} autoHideDuration={2500} onClose={() => setToast(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={toast.severity} variant="filled" sx={{ fontWeight: 600 }}>{toast.msg}</Alert></Snackbar>
    </>
  );
}
