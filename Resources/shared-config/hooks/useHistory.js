import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Undo/Redo hook for grid cell edits.
 * Tracks a history of (rowId, field, previousValue) snapshots.
 * Press Ctrl+Z to undo, Ctrl+Shift+Z to redo.
 */
export function useHistory(rows, setRows) {
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const isUndoing = useRef(false);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  // Push an edit to undo stack
  const pushEdit = useCallback((rowId, field, prevValue) => {
    if (isUndoing.current) return;
    setUndoStack(prev => [...prev.slice(-49), { rowId, field, prevValue, timestamp: Date.now() }]);
    setRedoStack([]); // Clear redo on new edit
  }, []);

  // Undo: revert the most recent edit
  const undo = useCallback(() => {
    setUndoStack(prev => {
      if (prev.length === 0) return prev;
      const entry = prev[prev.length - 1];
      const rest = prev.slice(0, -1);
      isUndoing.current = true;

      setRows(currentRows => {
        const updated = currentRows.map(r => {
          if (r._id !== entry.rowId) return r;
          return { ...r, [entry.field]: entry.prevValue };
        });
        return updated;
      });

      setRedoStack(redoPrev => [...redoPrev, entry]);
      // Schedule re-enable
      setTimeout(() => { isUndoing.current = false; }, 0);
      return rest;
    });
  }, [setRows]);

  // Redo
  const redo = useCallback(() => {
    setRedoStack(prev => {
      if (prev.length === 0) return prev;
      const entry = prev[prev.length - 1];
      const rest = prev.slice(0, -1);
      isUndoing.current = true;

      // We don't know the new value from just the undo entry,
      // but we push the current value back to undo stack so user can revert
      setRows(currentRows => {
        const currentRow = currentRows.find(r => r._id === entry.rowId);
        if (currentRow) {
          const currentVal = currentRow[entry.field];
          setUndoStack(u => [...u, { rowId: entry.rowId, field: entry.field, prevValue: currentVal, timestamp: Date.now() }]);
        }
        return currentRows;
      });

      setTimeout(() => { isUndoing.current = false; }, 0);
      return rest;
    });
  }, [setRows]);

  // Keyboard listener for Ctrl+Z / Ctrl+Shift+Z
  useEffect(() => {
    const handler = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if ((e.key === 'z' && e.shiftKey) || (e.key === 'Z')) {
        e.preventDefault();
        redo();
      }
      if (e.key === 'y' && e.ctrlKey) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  return {
    pushEdit,
    undo,
    redo,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    undoCount: undoStack.length,
    redoCount: redoStack.length,
  };
}
