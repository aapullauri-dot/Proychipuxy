import * as XLSX from "xlsx";
import type { InventoryItem, StockMovement } from "./api";

// Colores corporativos PLASTEX
const HEADER_FILL  = { fgColor: { rgb: "1B3584" } };
const ACCENT_FILL  = { fgColor: { rgb: "EEF3FF" } };
const BORDER = {
  top:    { style: "thin", color: { rgb: "CBD5E1" } },
  bottom: { style: "thin", color: { rgb: "CBD5E1" } },
  left:   { style: "thin", color: { rgb: "CBD5E1" } },
  right:  { style: "thin", color: { rgb: "CBD5E1" } },
};
const HEADER_STYLE = {
  fill: HEADER_FILL,
  font: { bold: true, color: { rgb: "FFFFFF" }, sz: 11 },
  alignment: { horizontal: "center", vertical: "center" },
  border: BORDER,
};
const CELL_STYLE = {
  alignment: { vertical: "center" },
  border: BORDER,
  font: { sz: 10 },
};
const CELL_ACCENT = { ...CELL_STYLE, fill: ACCENT_FILL };
const NUMBER_STYLE = { ...CELL_STYLE, numFmt: "#,##0.00", alignment: { horizontal: "right", vertical: "center" } };
const INT_STYLE    = { ...CELL_STYLE, numFmt: "#,##0",    alignment: { horizontal: "right", vertical: "center" } };

function applyStyle(ws: XLSX.WorkSheet, ref: string, style: any) {
  if (!ws[ref]) ws[ref] = { t: "z" };
  ws[ref].s = style;
}

function setColWidths(ws: XLSX.WorkSheet, widths: number[]) {
  ws["!cols"] = widths.map(w => ({ wch: w }));
}

function addTitle(ws: XLSX.WorkSheet, title: string, cols: number) {
  XLSX.utils.sheet_add_aoa(ws, [[title]], { origin: "A1" });
  ws["A1"].s = {
    font: { bold: true, sz: 14, color: { rgb: "1B3584" } },
    alignment: { horizontal: "center", vertical: "center" },
  };
  ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: cols - 1 } }];
}

// ── Exportar inventario completo ────────────────────────────────────────────

export function exportInventoryExcel(items: InventoryItem[]) {
  const wb = XLSX.utils.book_new();
  const date = new Date().toLocaleDateString("es-EC");

  // Hoja 1 — Inventario completo
  const headers = ["ID","Producto","SKU","Categoría","Cantidad","Unidad","Mín","Máx","Precio Unit.","Valor Total","Proveedor","Ubicación","Estado","Actualizado"];
  const rows = items.map((i, idx) => [
    i.id, i.product, i.sku, i.category,
    i.quantity, i.unit, i.minStock, i.maxStock,
    i.unitPrice, i.totalValue,
    i.supplier, i.location, i.status, i.lastUpdate,
  ]);

  const ws = XLSX.utils.aoa_to_sheet([]);
  addTitle(ws, `PLASTEX S.A. — Inventario Completo | ${date}`, headers.length);
  XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A2" });
  XLSX.utils.sheet_add_aoa(ws, rows, { origin: "A3" });

  // Estilos de encabezados
  headers.forEach((_, c) => {
    const ref = XLSX.utils.encode_cell({ r: 1, c });
    applyStyle(ws, ref, HEADER_STYLE);
  });

  // Estilos de filas
  rows.forEach((row, r) => {
    const style = r % 2 === 0 ? CELL_STYLE : CELL_ACCENT;
    row.forEach((_, c) => {
      const ref = XLSX.utils.encode_cell({ r: r + 2, c });
      const isNum = [4,6,7,8,9].includes(c);
      applyStyle(ws, ref, isNum ? (c >= 8 ? NUMBER_STYLE : INT_STYLE) : style);
    });
  });

  // Altura de filas
  ws["!rows"] = [{ hpt: 30 }, { hpt: 22 }, ...rows.map(() => ({ hpt: 18 }))];
  setColWidths(ws, [10, 32, 16, 16, 10, 9, 8, 8, 12, 13, 20, 14, 10, 13]);

  XLSX.utils.book_append_sheet(wb, ws, "Inventario");

  // Hoja 2 — Resumen por estado
  const statusCount = { ok: 0, low: 0, critical: 0, excess: 0 };
  let totalVal = 0;
  items.forEach(i => { statusCount[i.status as keyof typeof statusCount]++; totalVal += i.totalValue; });

  const ws2 = XLSX.utils.aoa_to_sheet([
    [`PLASTEX S.A. — Resumen | ${date}`],
    [],
    ["Estado",          "Cantidad de productos", "% del total"],
    ["Normal ✓",        statusCount.ok,           `${Math.round(statusCount.ok/items.length*100)}%`],
    ["Stock bajo ⚠",   statusCount.low,           `${Math.round(statusCount.low/items.length*100)}%`],
    ["Crítico ✗",       statusCount.critical,      `${Math.round(statusCount.critical/items.length*100)}%`],
    ["Exceso ↑",        statusCount.excess,        `${Math.round(statusCount.excess/items.length*100)}%`],
    [],
    ["Total productos", items.length, ""],
    ["Valor total USD", totalVal, ""],
  ]);

  ["A1","A3","B3","C3"].forEach(ref => applyStyle(ws2, ref, ref === "A1"
    ? { font: { bold: true, sz: 13, color: { rgb: "1B3584" } } }
    : HEADER_STYLE));

  ws2["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
  setColWidths(ws2, [22, 24, 14]);
  XLSX.utils.book_append_sheet(wb, ws2, "Resumen");

  XLSX.writeFile(wb, `Inventario_PLASTEX_${date.replace(/\//g, "-")}.xlsx`);
}

// ── Exportar movimientos ────────────────────────────────────────────────────

export function exportMovementsExcel(movements: StockMovement[]) {
  const wb = XLSX.utils.book_new();
  const date = new Date().toLocaleDateString("es-EC");
  const headers = ["Producto","Tipo","Cantidad","Unidad","Stock Anterior","Stock Nuevo","Usuario","Fecha","Hora","Observaciones"];
  const rows = movements.map(m => [
    m.productName, m.type === "entrada" ? "Entrada ↑" : "Salida ↓",
    m.quantity, m.unit, m.prevStock, m.newStock,
    m.user, m.date, m.time, m.notes ?? "",
  ]);

  const ws = XLSX.utils.aoa_to_sheet([]);
  addTitle(ws, `PLASTEX S.A. — Historial de Movimientos | ${date}`, headers.length);
  XLSX.utils.sheet_add_aoa(ws, [headers], { origin: "A2" });
  XLSX.utils.sheet_add_aoa(ws, rows, { origin: "A3" });

  headers.forEach((_, c) => applyStyle(ws, XLSX.utils.encode_cell({ r: 1, c }), HEADER_STYLE));
  rows.forEach((_, r) => {
    headers.forEach((__, c) => applyStyle(ws, XLSX.utils.encode_cell({ r: r + 2, c }),
      r % 2 === 0 ? CELL_STYLE : CELL_ACCENT));
  });

  ws["!rows"] = [{ hpt: 30 }, { hpt: 22 }, ...rows.map(() => ({ hpt: 18 }))];
  setColWidths(ws, [28, 11, 10, 9, 14, 11, 18, 12, 10, 28]);
  XLSX.utils.book_append_sheet(wb, ws, "Movimientos");
  XLSX.writeFile(wb, `Movimientos_PLASTEX_${date.replace(/\//g, "-")}.xlsx`);
}
