import axios from "axios";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle } from "docx";

// ── Grid API endpoints ──────────────────────────────────────────
const APIS = {
  features: { url: "http://localhost:5006/api/features", label: "Features Grid" },
  resources: { url: "http://localhost:5003/api/resources", label: "Resource Grid" },
  techStack: { url: "http://localhost:5000/api/grids", label: "Technical Stack" },
  assumptions: { url: "http://localhost:5004/api/assumptions", label: "Assumptions" },
  dependencies: { url: "http://localhost:5005/api/dependencies", label: "Dependencies" },
  queries: { url: "http://localhost:5002/api/grids", label: "Queries & Responses" },
  streams: { url: "http://localhost:5007/api/streams", label: "Streams Grid" },
  outOfScope: { url: "http://localhost:5012/api/out-of-scope", label: "Out of Scope" },
  milestones: { url: "http://localhost:5009/api/milestones", label: "Milestones" },
  schedule: { url: "http://localhost:5011/api/schedule", label: "Project Schedule" },
};

/**
 * Fetch data from all grids for a given project name and version.
 */
async function fetchAllGridData(projectName, version) {
  const pName = projectName || "Untitled";
  const ver = version || "Unnamed";

  // Fetch simple grids in parallel
  const [featuresRes, resourcesRes, assumptionsRes, dependenciesRes, outOfScopeRes, milestonesRes, scheduleRes] = await Promise.all([
    axios.get(APIS.features.url, { params: { projectName: pName, version: ver } }).catch(() => ({ data: [] })),
    axios.get(APIS.resources.url, { params: { projectName: pName, version: ver } }).catch(() => ({ data: [] })),
    axios.get(APIS.assumptions.url, { params: { projectName: pName, version: ver } }).catch(() => ({ data: [] })),
    axios.get(APIS.dependencies.url, { params: { projectName: pName, version: ver } }).catch(() => ({ data: [] })),
    axios.get(APIS.outOfScope.url, { params: { projectName: pName, version: ver } }).catch(() => ({ data: [] })),
    axios.get(APIS.milestones.url, { params: { projectName: pName, version: ver } }).catch(() => ({ data: [] })),
    axios.get(APIS.schedule.url, { params: { projectName: pName, version: ver } }).catch(() => ({ data: [] })),
  ]);

  // Streams Grid
  let streamsRows = [];
  try {
    await axios.post(`${APIS.streams.url}/seed`, { projectName: pName, version: ver }).catch(() => {});
    const streamsRes = await axios.get(APIS.streams.url, { params: { projectName: pName, version: ver } });
    streamsRows = Array.isArray(streamsRes.data) ? streamsRes.data : [];
  } catch { /* empty */ }

  // Compute total feature hours for streams value
  const featuresData = featuresRes.data || [];
  let totalFeatureHours = 0;
  for (const f of featuresData) {
    const h = parseFloat(f.effortsHours);
    if (!isNaN(h)) totalFeatureHours += h;
  }

  // Technical Stack
  const techStackGridName = `Technical Stack - ${pName}/${ver}`;
  let techStackRows = [];
  try {
    const tsRes = await axios.get(`${APIS.techStack.url}/${encodeURIComponent(techStackGridName)}/rows`);
    techStackRows = Array.isArray(tsRes.data) ? tsRes.data : [];
  } catch { /* empty */ }

  // Queries & Responses
  let queriesRows = [];
  try {
    const seedRes = await axios.post(`${APIS.queries.url}/seed`, {
      name: `Queries and Responses - ${pName}/${ver}`,
    });
    const gridId = seedRes.data?.data?._id;
    if (gridId) {
      const qRes = await axios.get(`${APIS.queries.url}/${gridId}/rows`);
      const qData = qRes.data?.data;
      queriesRows = qData?.rows || [];
    }
  } catch { /* empty */ }

  return {
    features: featuresData,
    resources: resourcesRes.data || [],
    techStack: techStackRows,
    assumptions: assumptionsRes.data || [],
    dependencies: dependenciesRes.data || [],
    queries: queriesRows,
    streams: streamsRows,
    totalFeatureHours,
    outOfScope: outOfScopeRes.data || [],
    milestones: milestonesRes.data || [],
    schedule: scheduleRes.data || [],
  };
}

// ── Helper: create a styled Word table ─────────────────────────
function createTable(headers, rows, getCellValues) {
  const COL_WIDTHS = rows.length > 0
    ? headers.map(() => Math.floor(9000 / headers.length))
    : [];

  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) =>
      new TableCell({
        width: { size: COL_WIDTHS[i] || 1000, type: WidthType.DXA },
        shading: { fill: "2b2b5e", color: "auto" },
        verticalAlign: "center",
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: h, bold: true, color: "ffffff", size: 18, font: "Calibri" })],
          }),
        ],
      })
    ),
  });

  const dataRows = rows.map((row, ri) => {
    const values = getCellValues(row);
    return new TableRow({
      children: values.map((val, ci) =>
        new TableCell({
          width: { size: COL_WIDTHS[ci] || 1000, type: WidthType.DXA },
          shading: { fill: ri % 2 === 0 ? "f2f2f7" : "ffffff", color: "auto" },
          children: [
            new Paragraph({
              spacing: { before: 40, after: 40 },
              children: [new TextRun({ text: String(val || ""), size: 18, font: "Calibri", color: "1d1d1f" })],
            }),
          ],
        })
      ),
    });
  });

  return new Table({
    width: { size: 9000, type: WidthType.DXA },
    rows: [headerRow, ...dataRows],
  });
}

// ── Grid section definitions (shared across all formats) ────────
function getGridSections(data) {
  const tfh = data.totalFeatureHours || 0;
  return [
    {
      key: "features", label: "1. Features Grid",
      headers: ["Platform", "Module", "Sub Module", "Question", "Answer", "Efforts/Hours"],
      getValues: (r) => [r.platform, r.module, r.subModule, r.question, r.answer, r.effortsHours],
    },
    {
      key: "resources", label: "2. Resource Grid",
      headers: ["Resource Name", ...Array.from({ length: 12 }, (_, c) => String(c + 1))],
      getValues: (r) => {
        const cols = [];
        for (let c = 1; c <= 12; c++) cols.push(r.columns?.[String(c)] || "");
        return [r.resourceName || "", ...cols];
      },
    },
    {
      key: "techStack", label: "3. Technical Stack",
      headers: ["Technical Stack", "Version", "Description", "Proficiency"],
      getValues: (r) => [r.data?.["Technical Stack"] || "", r.data?.["Version"] || "", r.data?.["Description"] || "", r.data?.["Proficiency"] || ""],
    },
    { key: "assumptions", label: "4. Assumptions Grid", headers: ["Assumption"], getValues: (r) => [r.text] },
    { key: "dependencies", label: "5. Dependencies Grid", headers: ["Dependency"], getValues: (r) => [r.text] },
    {
      key: "queries", label: "6. Queries & Responses",
      headers: ["Query", "Response"],
      getValues: (r) => [r.data?.query || "", r.data?.response || ""],
    },
    {
      key: "streams", label: "7. Streams Grid",
      headers: ["Stream", "Percentage", "Value"],
      getValues: (r) => [r.streamName || "", String(r.percentage ?? 0) + "%", ((parseFloat(r.percentage) || 0) / 100 * tfh).toFixed(2)],
    },
    { key: "outOfScope", label: "8. Out of Scope Grid", headers: ["Out of Scope"], getValues: (r) => [r.text] },
    {
      key: "milestones", label: "9. Milestone Grid",
      headers: ["Milestone", "Date"],
      getValues: (r) => [r.milestone || "", r.date || ""],
    },
    {
      key: "schedule", label: "10. Project Schedule Grid",
      headers: ["#", "Task", "Sub Task", "Planned Start", "Planned End", "Actual Start", "Actual End", "% Complete", "Milestone"],
      getValues: (r) => [r.serialNo || "", r.task || "", r.subTask || "", r.plannedStartDate || "", r.plannedEndDate || "", r.actualStartDate || "", r.actualEndDate || "", r.percentage != null ? String(r.percentage) + "%" : "", r.milestone ? "Yes" : "No"],
    },
  ];
}

// ── WORD Export ─────────────────────────────────────────────────
async function generateWordDoc(projectName, version) {
  const pName = projectName || "Untitled";
  const ver = version || "Unnamed";
  const data = await fetchAllGridData(pName, ver);
  const children = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [new TextRun({ text: pName, bold: true, size: 48, font: "Calibri", color: "1d1d1f" })],
    })
  );
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: `Version: ${ver}`, size: 28, font: "Calibri", color: "5b5aff" })],
    })
  );

  for (const section of getGridSections(data)) {
    const rows = data[section.key] || [];
    children.push(
      new Paragraph({
        spacing: { before: 400, after: 120 },
        children: [new TextRun({ text: section.label, bold: true, size: 28, font: "Calibri", color: "2b2b5e" })],
      })
    );
    if (rows.length === 0) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 200 },
          children: [new TextRun({ text: "(No data)", italics: true, size: 20, font: "Calibri", color: "888888" })],
        })
      );
    } else {
      children.push(createTable(section.headers, rows, (r) => section.getValues(r)));
      children.push(new Paragraph({ spacing: { after: 120 } }));
    }
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 600 },
      border: { top: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" } },
      children: [new TextRun({ text: `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, size: 16, font: "Calibri", color: "888888", italics: true })],
    })
  );

  return new Document({
    title: `${pName} - ${ver}`,
    description: `Export of all grid data for ${pName} version ${ver}`,
    creator: "Project Management Export",
    styles: {
      default: {
        document: { run: { font: "Calibri", size: 22, color: "1d1d1f" }, paragraph: { spacing: { after: 80 } } },
      },
    },
    sections: [{ children }],
  });
}

// ── EXCEL Export ────────────────────────────────────────────────
async function generateExcelSheets(projectName, version) {
  const pName = projectName || "Untitled";
  const ver = version || "Unnamed";
  const data = await fetchAllGridData(pName, ver);
  const wb = XLSX.utils.book_new();

  for (const section of getGridSections(data)) {
    const rows = data[section.key] || [];
    const sheetRows = rows.map((r) => section.getValues(r));
    const ws = XLSX.utils.aoa_to_sheet([section.headers, ...sheetRows]);
    ws["!cols"] = section.headers.map(() => ({ wch: 25 }));
    const sheetName = section.label.replace(/^\d+\.\s*/, "").substring(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  return wb;
}

// ── PDF Export ──────────────────────────────────────────────────
async function generatePDFDoc(projectName, version) {
  const pName = projectName || "Untitled";
  const ver = version || "Unnamed";
  const data = await fetchAllGridData(pName, ver);
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(18);
  doc.setTextColor(29, 29, 31);
  doc.text(pName, doc.internal.pageSize.getWidth() / 2, 18, { align: "center" });
  doc.setFontSize(12);
  doc.setTextColor(91, 90, 255);
  doc.text(`Version: ${ver}`, doc.internal.pageSize.getWidth() / 2, 26, { align: "center" });

  let startY = 36;

  for (const section of getGridSections(data)) {
    if (startY > 160) { doc.addPage(); startY = 20; }

    doc.setFontSize(12);
    doc.setTextColor(43, 43, 94);
    doc.text(section.label, 14, startY);
    startY += 6;

    const rows = data[section.key] || [];
    if (rows.length === 0) {
      doc.setFontSize(10);
      doc.setTextColor(136, 136, 136);
      doc.text("(No data)", 14, startY + 4);
      startY += 10;
    } else {
      const bodyRows = rows.map((r) => section.getValues(r));
      doc.autoTable({
        head: [section.headers],
        body: bodyRows,
        startY: startY,
        theme: "grid",
        headStyles: { fillColor: [43, 43, 94], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 8 },
        bodyStyles: { fontSize: 8, textColor: [29, 29, 31] },
        alternateRowStyles: { fillColor: [242, 242, 247] },
        margin: { left: 8, right: 8 },
      });
      startY = doc.lastAutoTable.finalY + 8;
    }
  }

  doc.setFontSize(8);
  doc.setTextColor(136, 136, 136);
  doc.text(
    `Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`,
    doc.internal.pageSize.getWidth() / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: "center" }
  );

  return doc;
}

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9_]/g, "_");
}

// ── Public export functions ─────────────────────────────────────
export async function exportToWord(projectName, version) {
  const pName = projectName || "Untitled";
  const ver = version || "Unnamed";
  const doc = await generateWordDoc(pName, ver);
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${sanitizeFileName(pName)}_${sanitizeFileName(ver)}_export.docx`);
}

export async function exportToExcel(projectName, version) {
  const pName = projectName || "Untitled";
  const ver = version || "Unnamed";
  const wb = await generateExcelSheets(pName, ver);
  const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(new Blob([wbout], { type: "application/octet-stream" }), `${sanitizeFileName(pName)}_${sanitizeFileName(ver)}_export.xlsx`);
}

export async function exportToPDF(projectName, version) {
  const pName = projectName || "Untitled";
  const ver = version || "Unnamed";
  const doc = await generatePDFDoc(pName, ver);
  doc.save(`${sanitizeFileName(pName)}_${sanitizeFileName(ver)}_export.pdf`);
}
