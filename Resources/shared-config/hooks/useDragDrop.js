import { useState, useCallback, useRef } from 'react';

/**
 * Drag-and-drop row reordering hook using native HTML5 DnD API.
 * Returns drag handlers to spread onto TableRow or drag handles.
 *
 * @param {Array} rows - Current rows array
 * @param {Function} onReorder - Called with (rows, draggedId, targetId) when drop occurs
 * @returns {Object} { draggedId, dragHandlers }
 */
export function useDragDrop(rows, onReorder) {
  const [draggedId, setDraggedId] = useState(null);
  const dragNode = useRef(null);
  const dragOverId = useRef(null);

  const handleDragStart = useCallback((e, rowId) => {
    setDraggedId(rowId);
    dragNode.current = e.target;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', rowId);
    // Add slight opacity to dragged row
    if (e.target.style) {
      e.target.style.opacity = '0.5';
    }
  }, []);

  const handleDragOver = useCallback((e, rowId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    dragOverId.current = rowId;
    // Visual feedback
    const target = e.currentTarget;
    if (target.style && draggedId !== rowId) {
      target.style.borderTop = '2px solid #7c73ff';
    }
  }, [draggedId]);

  const handleDragLeave = useCallback((e) => {
    const target = e.currentTarget;
    if (target.style) {
      target.style.borderTop = '';
    }
  }, []);

  const handleDrop = useCallback((e, targetId) => {
    e.preventDefault();
    // Reset visual feedback
    if (e.currentTarget.style) {
      e.currentTarget.style.borderTop = '';
    }
    if (dragNode.current?.style) {
      dragNode.current.style.opacity = '';
    }

    const sourceId = draggedId;
    if (!sourceId || sourceId === targetId) {
      setDraggedId(null);
      return;
    }

    if (onReorder) {
      // Find indices and reorder
      const sourceIdx = rows.findIndex(r => r._id === sourceId);
      const targetIdx = rows.findIndex(r => r._id === targetId);
      if (sourceIdx === -1 || targetIdx === -1) {
        setDraggedId(null);
        return;
      }
      const newRows = [...rows];
      const [moved] = newRows.splice(sourceIdx, 1);
      newRows.splice(targetIdx, 0, moved);
      onReorder(newRows, sourceId, targetId);
    }
    setDraggedId(null);
    dragNode.current = null;
  }, [draggedId, rows, onReorder]);

  const handleDragEnd = useCallback(() => {
    if (dragNode.current?.style) {
      dragNode.current.style.opacity = '';
    }
    setDraggedId(null);
    dragNode.current = null;
  }, []);

  
  /**
   * Get drag event handlers for a given row ID.
   * Spread onto a TableRow element.
   * Note: visual styles (opacity, cursor, border) should be applied via CSS class or sx prop,
   * not via inline style, to avoid conflicts with existing sx props.
   */
  const getDragHandlers = useCallback((rowId) => ({
    draggable: true,
    onDragStart: (e) => handleDragStart(e, rowId),
    onDragOver: (e) => handleDragOver(e, rowId),
    onDragLeave: handleDragLeave,
    onDrop: (e) => handleDrop(e, rowId),
    onDragEnd: handleDragEnd,
    className: draggedId === rowId ? 'rg-dragging' : '',
  }), [draggedId, handleDragStart, handleDragOver, handleDragLeave, handleDrop, handleDragEnd]);

  return {
    draggedId,
    getDragHandlers,
  };
}
