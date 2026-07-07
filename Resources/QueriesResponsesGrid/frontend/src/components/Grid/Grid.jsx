import { useState, useRef, useEffect } from 'react';
import { Box, TextField, Typography, Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Snackbar, Alert, Menu, MenuItem, Divider, Tooltip, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, Checkbox } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Share as ShareIcon, ContentCopy as CopyIcon, FileUpload as FileUploadIcon, Undo as UndoIcon, Redo as RedoIcon } from '@mui/icons-material';
import { useGrid } from '../../hooks/useGrid';
import gridApi from '../../api/gridApi';
import { useHistory } from '../../../../../shared-config/hooks/useHistory';
import { useDragDrop } from '../../../../../shared-config/hooks/useDragDrop';
import { useBulkSelect } from '../../../../../shared-config/hooks/useBulkSelect';
import { useImport } from '../../../../../shared-config/hooks/useImport';

export default function Grid({ projectName, version }) {
  const { grid, rows, loading, error, savingRows, addRow, updateRow, deleteRow, retry, toasts, dismissToast } = useGrid(projectName, version);
  const [localRows, setLocalRows] = useState([]);
  const [contextAnchor, setContextAnchor] = useState(null);
  const [contextIndex, setContextIndex] = useState(null);
  const [shareModal, setShareModal] = useState(null);
  const [copied, setCopied] = useState(false);
  const modalRef = useRef(null);

  // Sync localRows from the useGrid hook AND keep grid hook in sync after reorder
  useEffect(() => { setLocalRows(rows); }, [rows]);

  const { pushEdit, undo, redo, canUndo, canRedo, undoCount } = useHistory(localRows, setLocalRows);
  const { getDragHandlers } = useDragDrop(localRows, (newRows) => {
    setLocalRows(newRows);
    // Note: Drag-drop reorder is visual-only for this grid.
    // The order change won't persist to backend since useGrid doesn't expose reorder.
    // To persist, a backend reorder endpoint would be needed.
  });

  const handleBulkDelete = async (ids) => {
    for (const id of ids) { deleteRow(id); }
  };

  const handleBulkCopy = async (selectedRows) => {
    for (const row of selectedRows) { addRow(); }
  };

  const { selectedIds, selectedCount, isAllSelected, toggleSelect, selectAll, clearSelection, bulkDelete, bulkCopy } = useBulkSelect(localRows, { onDelete: handleBulkDelete, onCopy: handleBulkCopy });

  const handleImport = async (importedRows) => {
    if (!grid) return;
    for (const row of importedRows) {
      try { await gridApi.addRow(grid._id, row); } catch {}
    }
    const updatedRows = await gridApi.getRows(grid._id);
    setLocalRows(updatedRows);
  };

  const { triggerImport, importing, importInputProps } = useImport({ onImport: handleImport });

  const handleRowRightClick = (e, rowIndex) => { e.preventDefault(); setContextIndex(rowIndex); setContextAnchor(e.currentTarget); };

  const handleDelete = (id) => {
    setContextAnchor(null);
    if (!window.confirm('Delete this row?')) return;
    deleteRow(id);
  };

  const handleInsertAfter = () => { setContextAnchor(null); addRow(); };
  const handleInsertBefore = () => { setContextAnchor(null); addRow(); };

  const handleGenerateLinks = async () => {
    if (!grid) return;
    setShareModal({ loading: true });
    try {
      const result = await gridApi.generateLinks(grid._id);
      const data = result.data || {};
      setShareModal({ loading: false, url: data.shareUrl || null, count: data.queryCount || 0 });
    } catch (err) {
      setShareModal({ loading: false, error: err.message });
    }
  };

  const handleCopy = () => {
    if (!shareModal?.url) return;
    navigator.clipboard.writeText(shareModal.url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = shareModal.url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) return <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 8, justifyContent: 'center' }}><CircularProgress /><Typography color="text.secondary">Connecting to database…</Typography></Box>;
  if (error && !grid) return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}><Box sx={{ width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', bgcolor: 'error.main', color: '#fff' }}>!</Box><Typography color="text.secondary">{error}</Typography><Button variant="contained" onClick={retry}>Retry</Button></Box>;

  const columns = grid?.columns || [];

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Button size="small" variant="outlined" startIcon={<AddIcon />} onClick={addRow}>Add</Button>
        <Button size="small" variant="outlined" startIcon={<FileUploadIcon />} onClick={triggerImport} disabled={importing}>{importing ? 'Importing…' : 'Import'}</Button>
        <input {...importInputProps} />
        <Button size="small" variant="outlined" startIcon={<ShareIcon />} onClick={handleGenerateLinks} disabled={!grid || rows.length === 0}>Generate Links</Button>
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
          {columns.map(col => <TableCell key={col.key}>{col.label}</TableCell>)}
          <TableCell align="center" sx={{ width: 80 }}>Actions</TableCell>
        </TableRow></TableHead>
          <TableBody>
            {localRows.length === 0 ? (<TableRow><TableCell colSpan={columns.length + 2} align="center" sx={{ py: 8 }}><Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}><Typography color="text.secondary">No rows yet.</Typography><Button variant="contained" color="primary" onClick={addRow}>Add first row</Button></Box></TableCell></TableRow>
            ) : (localRows.map((row, index) => (
              <TableRow key={row._id} hover {...getDragHandlers(row._id)} sx={{ opacity: savingRows.has(row._id) ? 0.4 : 1 }} onContextMenu={(e) => handleRowRightClick(e, index)}>
                <TableCell align="center"><Checkbox size="small" checked={selectedIds.has(row._id)} onChange={() => toggleSelect(row._id)} onClick={(e) => e.stopPropagation()} /></TableCell>
                {columns.map(col => <TableCell key={col.key}><GridCell value={row.data?.[col.key] || ''} rowId={row._id} field={col.key} onUpdate={updateRow} /></TableCell>)}
                <TableCell align="center"><Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                  <Tooltip title="Insert"><IconButton size="small" onClick={() => handleInsertAfter(index)}><AddIcon fontSize="small" /></IconButton></Tooltip>
                  <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDelete(row._id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                </Box></TableCell>
              </TableRow>
            )))}
          </TableBody>
        </Table>
      </TableContainer>

      {localRows.length > 0 && <Box sx={{ mt: 2 }}><Button startIcon={<AddIcon />} variant="outlined" color="primary" onClick={addRow} sx={{ borderStyle: 'dashed' }}>Add row</Button></Box>}

      <Menu anchorEl={contextAnchor} open={Boolean(contextAnchor)} onClose={() => setContextAnchor(null)}>
        <MenuItem onClick={handleInsertBefore}>Insert row above</MenuItem>
        <MenuItem onClick={handleInsertAfter}>Insert row below</MenuItem>
        <Divider /><MenuItem onClick={() => handleDelete(rows[contextIndex]?._id)} sx={{ color: 'error.main' }}>Delete row</MenuItem>
      </Menu>

      {/* Share Links Dialog */}
      <Dialog open={Boolean(shareModal)} onClose={() => { setShareModal(null); setCopied(false); }} maxWidth="sm" fullWidth>
        <DialogTitle>Share Link</DialogTitle>
        <DialogContent ref={modalRef}>
          {shareModal?.loading ? <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 4, justifyContent: 'center' }}><CircularProgress /><Typography>Generating link…</Typography></Box>
          : shareModal?.error ? <Alert severity="error">{shareModal.error}</Alert>
          : !shareModal?.url ? <Typography color="text.secondary">No questions found to generate a link. Add rows with queries first.</Typography>
          : <Box><Typography variant="body2" sx={{ mb: 2 }}>Share this link to let others answer <strong>{shareModal.count}</strong> question{shareModal.count !== 1 ? 's' : ''}.</Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField fullWidth size="small" value={shareModal.url} slotProps={{ input: { readOnly: true } }} onClick={(e) => e.target.select()} />
              <Button variant="contained" color="primary" onClick={handleCopy} startIcon={<CopyIcon />}>{copied ? 'Copied' : 'Copy'}</Button>
            </Box>
          </Box>}
        </DialogContent>
        <DialogActions><Button onClick={() => { setShareModal(null); setCopied(false); }}>Close</Button></DialogActions>
      </Dialog>

      {toasts.length > 0 && <Box sx={{ position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)', zIndex: 10000, display: 'flex', flexDirection: 'column', gap: 1 }}>
        {toasts.map(t => <Snackbar key={t.id} open autoHideDuration={2500} onClose={() => dismissToast(t.id)}><Alert severity={t.type} variant="filled" sx={{ fontWeight: 600 }}>{t.message}</Alert></Snackbar>)}
      </Box>}
    </>
  );
}

function GridCell({ value, field, rowId, onUpdate }) {
  const [localValue, setLocalValue] = useState(value);
  useEffect(() => { setLocalValue(value); }, [value]);
  const handleBlur = () => { if (localValue !== value) onUpdate(rowId, field, localValue); };
  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.blur(); } if (e.key === 'Escape') { setLocalValue(value); e.target.blur(); } };
  return <TextField size="small" variant="outlined" value={localValue} onChange={(e) => setLocalValue(e.target.value)} onBlur={handleBlur} onKeyDown={handleKeyDown} placeholder="—" fullWidth multiline minRows={1} maxRows={4} />;
}
