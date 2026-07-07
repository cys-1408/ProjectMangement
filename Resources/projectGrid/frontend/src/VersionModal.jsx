import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Typography, Alert } from '@mui/material';

export default function VersionModal({ open, projectName, onConfirm, onCancel }) {
  const [versionName, setVersionName] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = versionName.trim();
    if (!trimmed) { setError('Please enter a version name/number.'); return; }
    setError('');
    onConfirm(trimmed);
    setVersionName('');
  };

  const handleCancel = () => { setVersionName(''); setError(''); onCancel(); };

  return (
    <Dialog open={open} onClose={handleCancel} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          <Typography variant="h6">Add Version</Typography>
          {projectName && <Typography variant="caption" color="text.secondary">Project: {projectName}</Typography>}
        </DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            autoFocus
            fullWidth
            label="Version Name / Number"
            placeholder="e.g. v1.0, 2.0, Sprint-1"
            value={versionName}
            onChange={(e) => setVersionName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel}>Cancel</Button>
          <Button type="submit" variant="contained" color="primary">Add Version & Open Builder</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
