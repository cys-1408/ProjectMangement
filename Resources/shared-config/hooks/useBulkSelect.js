import { useState, useCallback, useMemo } from 'react';

/**
 * Bulk row selection hook.
 * Provides checkboxes, select-all, and bulk operation handlers.
 *
 * @param {Array} rows - The current rows array from the grid
 * @param {Function} onDelete - Called with array of row IDs to delete
 * @param {Function} onCopy - Called with array of row objects to copy
 * @param {Function} onExport - Called with array of row objects to export
 */
export function useBulkSelect(rows, { onDelete, onCopy, onExport } = {}) {
  const [selectedIds, setSelectedIds] = useState(new Set());

  const allIds = useMemo(() => rows.map(r => r._id), [rows]);

  const toggleSelect = useCallback((id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(prev => prev.size === allIds.length ? new Set() : new Set(allIds));
  }, [allIds]);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  const selectedRows = useMemo(() => rows.filter(r => selectedIds.has(r._id)), [rows, selectedIds]);

  const bulkDelete = useCallback(async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`Delete ${selectedIds.size} selected row${selectedIds.size > 1 ? 's' : ''}?`)) return;
    if (onDelete) {
      await onDelete(Array.from(selectedIds));
    }
    setSelectedIds(new Set());
  }, [selectedIds, onDelete]);

  const bulkCopy = useCallback(async () => {
    if (selectedIds.size === 0) return;
    if (onCopy) {
      await onCopy(selectedRows);
    }
  }, [selectedIds, selectedRows, onCopy]);

  const bulkExport = useCallback(async () => {
    if (selectedIds.size === 0) return;
    if (onExport) {
      await onExport(selectedRows);
    }
  }, [selectedIds, selectedRows, onExport]);

  return {
    selectedIds,
    selectedCount: selectedIds.size,
    isAllSelected: allIds.length > 0 && selectedIds.size === allIds.length,
    toggleSelect,
    selectAll,
    clearSelection,
    selectedRows,
    bulkDelete,
    bulkCopy,
    bulkExport,
  };
}
