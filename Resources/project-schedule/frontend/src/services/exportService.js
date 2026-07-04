import axios from "axios";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import { applyPlugin } from "jspdf-autotable";
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle } from "docx";
applyPlugin(jsPDF);

const API_URL = "http://127.0.0.1:5011/api/schedule";

function sanitizeFileName(name) { return name.replace(/[^a-zA-Z0-9_]/g, "_"); }

async function fetchData(projectName, version) {
  const pName = projectName || "Untitled"; const ver = version || "Unnamed";
  try {
    const res = await axios.get(API_URL, { params: { projectName: pName, version: ver } });
    return Array.isArray(res.data) ? res.data : [];
  } catch { return []; }
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function getRowsData(rows) {
  return rows.map((r, i) => [
    r.serialNo || (i + 1),
    r.task || '',
    r.subTask || '',
    formatDate(r.plannedStartDate),
    formatDate(r.plannedEndDate),
    formatDate(r.actualStartDate),
    formatDate(r.actualEndDate),
    `${parseFloat(r.percentage) || 0}%`,
    r.milestone ? '✓' : '✗'
  ]);
}

const HEADERS = ['#', 'Task', 'Sub Task', 'Planned Start', 'Planned End', 'Actual Start', 'Actual End', '% Complete', 'Milestone'];
const COL_W = [600, 3000, 3000, 1800, 1800, 1800, 1800, 1200, 1000];

export async function exportToWord(projectName, version) {
  const pName = projectName || "Untitled"; const ver = version || "Unnamed";
  const rows = await fetchData(pName, ver);
  const data = getRowsData(rows);

  const headerRow = new TableRow({
    tableHeader: true,
    children: HEADERS.map((h, i) => new TableCell({
      width: { size: COL_W[i], type: WidthType.DXA },
      shading: { fill: "2b2b5e" },
      verticalAlign: "center",
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: h, bold: true, color: "ffffff", size: 16, font: "Calibri" })]
      })]
    }))
  });

  const dataRows = rows.length > 0 ? data.map((vals, ri) => new TableRow({
    children: vals.map((val, ci) => new TableCell({
      width: { size: COL_W[ci], type: WidthType.DXA },
      shading: { fill: ri % 2 === 0 ? "f2f2f7" : "ffffff" },
      children: [new Paragraph({
        spacing: { before: 30, after: 30 },
        children: [new TextRun({ text: String(val || ""), size: 16, font: "Calibri", color: "1d1d1f" })]
      })]
    }))
  })) : [];

  const children = [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: pName, bold: true, size: 48, font: "Calibri", color: "1d1d1f" })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 300 }, children: [new TextRun({ text: `Version: ${ver}`, size: 28, font: "Calibri", color: "5b5aff" })] }),
    new Paragraph({ spacing: { before: 200, after: 120 }, children: [new TextRun({ text: "Project Schedule Grid", bold: true, size: 28, font: "Calibri", color: "2b2b5e" })] }),
    rows.length === 0
      ? new Paragraph({ spacing: { before: 80, after: 200 }, children: [new TextRun({ text: "(No data)", italics: true, size: 20, font: "Calibri", color: "888888" })] })
      : new Table({ width: { size: 16000, type: WidthType.DXA }, rows: [headerRow, ...dataRows] }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { before: 400 },
      border: { top: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" } },
      children: [new TextRun({ text: `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, size: 16, font: "Calibri", color: "888888", italics: true })]
    }),
  ];

  const doc = new Document({
    title: `${pName} - ${ver} - Schedule`,
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    sections: [{ children }]
  });
  saveAs(await Packer.toBlob(doc), `${sanitizeFileName(pName)}_${sanitizeFileName(ver)}_Schedule.docx`);
  return true;
}

export async function exportToExcel(projectName, version) {
  const pName = projectName || "Untitled"; const ver = version || "Unnamed";
  const rows = await fetchData(pName, ver);
  const data = getRowsData(rows);
  const ws = XLSX.utils.aoa_to_sheet([HEADERS, ...data]);
  ws["!cols"] = [{ wch: 5 }, { wch: 25 }, { wch: 25 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 10 }, { wch: 10 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Schedule");
  saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), `${sanitizeFileName(pName)}_${sanitizeFileName(ver)}_Schedule.xlsx`);
  return true;
}

export async function exportToPDF(projectName, version) {
  const pName = projectName || "Untitled"; const ver = version || "Unnamed";
  const rows = await fetchData(pName, ver);
  const data = getRowsData(rows);
  const doc = new jsPDF({ orientation: 'landscape' });

  doc.setFontSize(18);
  doc.text(pName, doc.internal.pageSize.getWidth() / 2, 18, { align: "center" });
  doc.setFontSize(12);
  doc.setTextColor(91, 90, 255);
  doc.text(`Version: ${ver}`, doc.internal.pageSize.getWidth() / 2, 26, { align: "center" });
  doc.setFontSize(14);
  doc.setTextColor(43, 43, 94);
  doc.text("Project Schedule Grid", 14, 38);

  if (rows.length > 0) {
    doc.autoTable({
      head: [HEADERS],
      body: data,
      startY: 42,
      theme: "grid",
      headStyles: { fillColor: [43, 43, 94], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [242, 242, 247] },
      styles: { cellPadding: 2 },
      columnStyles: {
        0: { cellWidth: 10 },
        1: { cellWidth: 45 },
        2: { cellWidth: 45 },
        3: { cellWidth: 28 },
        4: { cellWidth: 28 },
        5: { cellWidth: 28 },
        6: { cellWidth: 28 },
        7: { cellWidth: 18 },
        8: { cellWidth: 14 },
      }
    });
  }

  doc.setFontSize(8);
  doc.setTextColor(136, 136, 136);
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });
  doc.save(`${sanitizeFileName(pName)}_${sanitizeFileName(ver)}_Schedule.pdf`);
  return true;
}
