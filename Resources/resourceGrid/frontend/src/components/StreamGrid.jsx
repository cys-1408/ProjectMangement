import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, TextField, Typography, Button, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Snackbar, Alert, Menu, MenuItem, Chip, Tooltip, CircularProgress } from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import streamApi from '../services/streamApi';

export default function StreamGrid({ projectName, version }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});
  const [error, setError] = useState(null);
  const [contextAnchor, setContextAnchor] = useState(null);
  const [contextIndex, setContextIndex] = useState(null);
  const [toast, setToast] = useState({ open: false, msg: '', severity: 'success' });
  const [totalFeatureHours, setTotalFeatureHours] = useState(0);

  const showToast = (msg, severity = 'success') => setToast({ open: true, msg, severity });

  const fetchTotalHours = useCallback(async () => {
    const total = await streamApi.fetchTotalFeatureHours(projectName, version);
    setTotalFeatureHours(total);
  }, [projectName, version]);

  const fetchRows = useCallback(async () => {
    try {
      setLoading(true);
      await streamApi.seed(projectName, version);
      const data = await streamApi.getAll(projectName, version);
      setRows(data);
      setError(null);
    } catch {
      setError('Failed to load grid data. Is the backend running?');
    } finally { setLoading(false); }
  }, [projectName, version]);

  useEffect(() => { fetchRows(); fetchTotalHours(); }, [fetchRows, fetchTotalHours]);
  useEffect(() => { const interval = setInterval(fetchTotalHours, 30000); return () => clearInterval(interval); }, [fetchTotalHours]);

  const handleAddRow = async () => {
    try {
      const newRow = await streamApi.create({ projectName, version, streamName: '', percentage: 0 });
      setRows(prev => [...prev, newRow]);
      showToast('Stream added');
    } catch { showToast('Failed to add stream', 'error'); }
  };

  const handleUpdateRow = async (id, field, value) => {
    setSaving(prev => ({ ...prev, [id]: true }));
    try {
      const updatedRow = await streamApi.update(id, { [field]: value });
      setRows(prev => prev.map(row => (row._id === id ? updatedRow : row)));
    } catch {
      showToast('Save failed', 'error');
      fetchRows();
    } finally { setSaving(prev => ({ ...prev, [id]: false })); }
  };

  const handleDeleteRow = async (id) => {
    setContextAnchor(null);
    if (!window.confirm('Delete this stream?')) return;
    try {
      await streamApi.remove(id);
      setRows(prev => prev.filter(row => row._id !== id));
      showToast('Stream deleted');
    } catch { showToast('Failed to delete stream', 'error'); }
  };

  const handleContextMenu = (e, rowIndex) => { e.preventDefault(); setContextIndex(rowIndex); setContextAnchor(e.currentTarget); };

  const computeValue = (percentage) => ((parseFloat(percentage) || 0) / 100 * totalFeatureHours).toFixed(2);

  if (loading) return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}><CircularProgress /><Typography color="text.secondary">Connecting to database…</Typography></Box>;
  if (error) return <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}><Typography color="error">!</Typography><Typography color="text.secondary">{error}</Typography><Button variant="contained" onClick={fetchRows}>Retry</Button></Box>;

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, mb: 2, bgcolor: 'rgba(120,100,255,0.06)', border: 1, borderColor: 'divider', borderRadius: 1 }}>
        <Typography variant="body2" color="text.secondary">Total Feature Hours:</Typography>
        <Typography variant="body1" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #7c73ff 0%, #a060ff 50%, #c070ff 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {totalFeatureHours}
        </Typography>
        <Tooltip title="Refresh"><IconButton size="small" onClick={fetchTotalHours} sx={{ ml: 'auto' }}><RefreshIcon fontSize="small" /></IconButton></Tooltip>
      </Box>

      <TableContainer component={Paper} sx={{ borderRadius: 2, border: 1, borderColor: 'divider', bgcolor: 'rgba(120,100,255,0.06)' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Streams</TableCell>
              <TableCell sx={{ width: 130 }}>Percentage</TableCell>
              <TableCell sx={{ width: 130 }}>Value</TableCell>
              <TableCell align="center" sx={{ width: 80 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow><TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                  <Typography color="text.secondary">No streams found.</Typography>
                  <Button variant="contained" color="primary" onClick={handleAddRow}>Add first stream</Button>
                </Box>
              </TableCell></TableRow>
            ) : (
              rows.map((row, index) => (
                <TableRow key={row._id} hover sx={{ opacity: saving[row._id] ? 0.4 : 1 }} onContextMenu={(e) => handleContextMenu(e, index)}>
                <TableCell>
                    {row.isDefault ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, height: 34 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, opacity: 0.85 }}>{row.streamName}</Typography>
                        <Chip label="Default" size="small" color="primary" variant="outlined" sx={{ fontSize: '0.625rem' }} />
                      </Box>
                    ) : (
                      <GridCell value={row.streamName || ''} rowId={row._id} field="streamName" placeholder="Stream name…" onUpdate={handleUpdateRow} />
                    )}
                  </TableCell>
                  <TableCell>
                    <PercentageCell value={row.percentage} rowId={row._id} onUpdate={handleUpdateRow} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>{computeValue(row.percentage)}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    {!row.isDefault && (
                      <Tooltip title="Delete"><IconButton size="small" color="error" onClick={() => handleDeleteRow(row._id)}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ mt: 2 }}>
        <Button startIcon={<AddIcon />} variant="outlined" color="primary" onClick={handleAddRow} sx={{ borderStyle: 'dashed' }}>Add stream</Button>
      </Box>

      <Menu anchorEl={contextAnchor} open={Boolean(contextAnchor)} onClose={() => setContextAnchor(null)}>
        {rows[contextIndex]?.isDefault ? (
          <MenuItem disabled>Default streams cannot be deleted</MenuItem>
        ) : (
          <MenuItem onClick={() => handleDeleteRow(rows[contextIndex]?._id)} sx={{ color: 'error.main' }}>Delete stream</MenuItem>
        )}
      </Menu>

      <Snackbar open={toast.open} autoHideDuration={2500} onClose={() => setToast(prev => ({ ...prev, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={toast.severity} variant="filled" sx={{ fontWeight: 600 }}>{toast.msg}</Alert>
      </Snackbar>
    </>
  );
}

function GridCell({ value, field, rowId, placeholder, onUpdate }) {
  const [localValue, setLocalValue] = useState(value);
  useEffect(() => { setLocalValue(value); }, [value]);

  const handleBlur = () => { if (localValue !== value) onUpdate(rowId, field, localValue); };
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape') { setLocalValue(value); e.target.blur(); }
  };

  return <TextField size="small" variant="outlined" value={localValue} onChange={(e) => setLocalValue(e.target.value)} onBlur={handleBlur} onKeyDown={handleKeyDown} placeholder={placeholder || '—'} fullWidth />;
}

function PercentageCell({ value, rowId, onUpdate }) {
  const [localValue, setLocalValue] = useState(value ?? 0);
  useEffect(() => { setLocalValue(value ?? 0); }, [value]);

  const handleBlur = () => {
    const parsed = parseFloat(localValue) || 0;
    if (parsed !== (value ?? 0)) onUpdate(rowId, 'percentage', parsed);
  };
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape') { setLocalValue(value ?? 0); e.target.blur(); }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <TextField size="small" variant="outlined" type="number" value={localValue} onChange={(e) => setLocalValue(e.target.value)} onBlur={handleBlur} onKeyDown={handleKeyDown} sx={{ '& .MuiOutlinedInput-root': { textAlign: 'right', fontSize: '0.75rem' } }} slotProps={{ htmlInput: { min: 0, max: 100, step: 0.01 } }} />
      <Typography variant="caption" color="text.disabled">%</Typography>
    </Box>
  );
}
