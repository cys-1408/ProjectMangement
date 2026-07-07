import { useState, useCallback, useRef } from 'react';

/**
 * Import hook — provides a file input trigger and CSV/XLSX parsing.
 * Supports .csv and .xlsx files.
 *
 * For XLSX support, install the `xlsx` npm package in your project.
 * Falls back gracefully if not available and only accepts CSV.
 *
 * @param {Function} onImport - Called with parsed array of row data objects
 */
export function useImport({ onImport } = {}) {
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState(null);
  const importFileRef = useRef(null);

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportError(null);
    try {
      const fileName = file.name.toLowerCase();
      let rows;

      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        rows = await parseXLSX(file);
      } else {
        const text = await file.text();
        rows = parseCSV(text);
      }

      if (!rows || rows.length === 0) {
        setImportError('No data found in file. Make sure the first row contains column headers.');
        setImporting(false);
        return;
      }
      if (onImport) {
        await onImport(rows);
      }
    } catch (err) {
      setImportError(err.message || 'Failed to parse file.');
    } finally {
      setImporting(false);
      if (e.target) e.target.value = '';
    }
  }, [onImport]);

  const triggerImport = useCallback(() => {
    importFileRef.current?.click();
  }, []);

  const clearImport = useCallback(() => {
    setImportError(null);
  }, []);

  return {
    importFileRef,
    triggerImport,
    importing,
    importError,
    clearImport,
    importInputProps: {
      ref: importFileRef,
      type: 'file',
      accept: '.csv,.xlsx,.xls',
      style: { display: 'none' },
      onChange: handleFileChange,
    },
  };
}

/**
 * Parse an XLSX file using the xlsx library (SheetJS).
 * Uses dynamic import so the library is only loaded when needed.
 */
async function parseXLSX(file) {
  let XLSX;
  try {
    // Dynamic import — works if xlsx is installed in the consuming project
    XLSX = await import('xlsx');
  } catch {
    throw new Error(
      'XLSX parsing requires the "xlsx" package. Install it with: npm install xlsx\n' +
      'Or use a .csv file instead.'
    );
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  // Use the first sheet
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!firstSheet) return [];

  // Convert to array of arrays (including header row)
  const data = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

  if (data.length < 2) return [];

  // First row = headers
  const headers = data[0].map(h => String(h || '').trim());
  const result = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.every(cell => cell === undefined || cell === null || cell === '')) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      const val = row[idx];
      obj[h] = val !== undefined && val !== null ? String(val).trim() : '';
    });
    result.push(obj);
  }

  return result;
}

/**
 * CSV parser. Returns array of objects using first row as headers.
 */
function parseCSV(text) {
  const lines = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === '\n' && !inQuotes) {
      lines.push(current);
      current = '';
    } else if (ch === '\r' && !inQuotes) {
      // skip carriage return
    } else {
      current += ch;
    }
  }
  if (current.trim()) lines.push(current);

  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"/, '').replace(/"$/, ''));
  const result = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(',').map(v => v.trim().replace(/^"/, '').replace(/"$/, ''));
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] || '';
    });
    result.push(row);
  }

  return result;
}
