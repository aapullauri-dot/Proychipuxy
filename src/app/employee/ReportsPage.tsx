import { useState, useEffect } from "react";
import {
  Download, Calendar, TrendingUp, Package, BarChart3,
  PieChart as PieChartIcon, RefreshCw, ArrowRight, X, ChevronLeft, ChevronRight,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, PieChart, Pie, Cell,
} from "recharts";
import { api, MonthlyMovement, CategoryDistribution, TopProduct, InventoryItem } from "../lib/api";
import { StatusBadge } from "./DashboardPage";
import { AppPage } from "../lib/types";

interface Props { navigate: (p: AppPage) => void }

const CHANGE_LOG = [
  { date: "2026-06-20", user: "Carlos Mendoza", action: "Actualización",   product: "Balde Industrial 20L",    detail: "Stock: 28 → 12" },
  { date: "2026-06-20", user: "Ana Gutiérrez",  action: "Alta",            product: "Tote Flexitank 500L",     detail: "Stock inicial: 22" },
  { date: "2026-06-19", user: "Luis Torres",    action: "Actualización",   product: "Gaveta GI-45 Azul",       detail: "Stock: 120 → 89" },
  { date: "2026-06-18", user: "Carlos Mendoza", action: "Reconstrucción",  product: "Inventario General",      detail: "8 registros modificados" },
  { date: "2026-06-17", user: "Ana Gutiérrez",  action: "Actualización",   product: "Contenedor IBC 1000L",    detail: "Stock: 14 → 8" },
];

export default function ReportsPage({ navigate }: Props) {
  const [dateRange, setDateRange]   = useState("30d");
  const [rangeModal, setRangeModal] = useState(false);
  const [logModal, setLogModal]     = useState(false);
  const [monthly, setMonthly]       = useState<MonthlyMovement[]>([]);
  const [categories, setCategories] = useState<CategoryDistribution[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [inventory, setInventory]   = useState<InventoryItem[]>([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    Promise.all([api.reports.get(), api.inventory.getAll()])
      .then(([rep, inv]) => {
        setMonthly(rep.monthlyMovement);
        setCategories(rep.categoryDistribution);
        setTopProducts(rep.topProducts);
        setInventory(inv);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // ── KPIs reales ──────────────────────────────────────────────────────────
  const totalValue    = inventory.reduce((s, i) => s + i.totalValue, 0);
  const totalQty      = inventory.reduce((s, i) => s + i.quantity, 0);
  const alertCount    = inventory.filter(i => i.status === "critical" || i.status === "low").length;
  const statusCounts  = {
    ok:       inventory.filter(i => i.status === "ok").length,
    low:      inventory.filter(i => i.status === "low").length,
    critical: inventory.filter(i => i.status === "critical").length,
    excess:   inventory.filter(i => i.status === "excess").length,
  };

  // ── CSV helpers ──────────────────────────────────────────────────────────
  const downloadCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const exportFns = [
    // 0 — Inventario completo
    () => downloadCSV(
      `inventario_${new Date().toISOString().split("T")[0]}.csv`,
      ["ID","Producto","SKU","Categoría","Cantidad","Mín","Máx","Precio","Valor Total","Proveedor","Ubicación","Estado"],
      inventory.map(i => [i.id,i.product,i.sku,i.category,i.quantity,i.minStock,i.maxStock,i.unitPrice,i.totalValue,i.supplier,i.location,i.status])
    ),
    // 1 — Movimientos
    () => downloadCSV("movimientos_mensuales.csv", ["Mes","Entradas","Salidas","Stock"], monthly.map(m => [m.month,m.entradas,m.salidas,m.stock])),
    // 2 — Categorías
    () => downloadCSV("categorias.csv", ["Categoría","Cantidad"], categories.map(c => [c.name,c.value])),
    // 3 — Top productos
    () => downloadCSV("top_productos.csv", ["Producto","Movimiento"], topProducts.map(p => [p.product,p.movement])),
  ];

  const REPORT_CARDS = [
    { icon: Package,   label: "Reporte de Inventario",      sub: "Exportar stock completo",         color: "#2563EB", bg: "#EEF3FF" },
    { icon: TrendingUp,label: "Reporte de Movimientos",     sub: "Entradas y salidas del período",   color: "#16A34A", bg: "#F0FDF4" },
    { icon: BarChart3, label: "Reporte por Categoría",      sub: "Análisis por tipo de producto",    color: "#7C3AED", bg: "#F5F3FF" },
    { icon: RefreshCw, label: "Reporte de Reconstrucciones",sub: "Historial de cambios",             color: "#EA580C", bg: "#FFF7ED" },
  ];

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex flex-col gap-6">

      {/* ── Modal: Rango personalizado ── */}
      {rangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} onClick={() => setRangeModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-slate-800 font-extrabold">Seleccionar Rango</h3>
              <button onClick={() => setRangeModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="p-5 flex flex-col gap-2">
              {[["7d","Últimos 7 días"],["30d","Últimos 30 días"],["90d","Últimos 90 días"],["1y","Último año"]].map(([val, label]) => (
                <button key={val} onClick={() => { setDateRange(val); setRangeModal(false); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all ${dateRange === val ? "text-white" : "text-slate-700 hover:bg-slate-50"}`}
                  style={dateRange === val ? { background: "linear-gradient(135deg, #1B3584, #2563EB)" } : {}}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Historial completo ── */}
      {logModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} onClick={() => setLogModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-100 sticky top-0 bg-white">
              <h3 className="text-slate-800 font-extrabold">Historial Completo de Cambios</h3>
              <button onClick={() => setLogModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <table className="w-full">
              <thead><tr style={{ backgroundColor: "#F8FAFF" }}>
                {["Fecha","Usuario","Acción","Producto","Detalle"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {CHANGE_LOG.map((log, i) => (
                  <tr key={i} className="border-t border-slate-50 hover:bg-slate-50/60">
                    <td className="px-4 py-3 text-slate-500 text-xs">{log.date}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-[10px] font-bold">
                          {log.user.split(" ").map(n => n[0]).join("")}
                        </div>
                        <span className="text-slate-700 text-sm">{log.user}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-lg text-xs font-bold ${log.action === "Alta" ? "bg-green-50 text-green-700" : log.action === "Reconstrucción" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{log.action}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700 text-sm">{log.product}</td>
                    <td className="px-4 py-3 text-slate-500 text-sm">{log.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-slate-800 font-extrabold text-xl">Reportes y Estadísticas</h1>
          <p className="text-slate-500 text-sm">Análisis visual del inventario · PLASTEX S.A.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
            {["7d","30d","90d","1y"].map(d => (
              <button key={d} onClick={() => setDateRange(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${dateRange === d ? "text-white shadow" : "text-slate-600 hover:text-slate-800"}`}
                style={dateRange === d ? { background: "linear-gradient(135deg, #1B3584, #2563EB)" } : {}}>
                {d}
              </button>
            ))}
          </div>
          <button onClick={() => setRangeModal(true)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:border-blue-300 hover:text-blue-600 transition-all">
            <Calendar size={15} /> Rango
          </button>
        </div>
      </div>

      {/* ── KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Valor Total Inventario", val: `$${totalValue.toLocaleString()}`,  color: "#2563EB", bg: "#EEF3FF", icon: Package },
          { label: "Unidades en Stock",      val: totalQty.toLocaleString(),           color: "#16A34A", bg: "#F0FDF4", icon: BarChart3 },
          { label: "Categorías Activas",     val: categories.length,                   color: "#7C3AED", bg: "#F5F3FF", icon: PieChartIcon },
          { label: "Productos con Alerta",   val: alertCount,                          color: "#DC2626", bg: "#FEF2F2", icon: TrendingUp },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: k.bg }}>
              <k.icon size={20} style={{ color: k.color }} />
            </div>
            <div className="text-2xl font-extrabold text-slate-800 mb-0.5">{k.val}</div>
            <div className="text-slate-500 text-sm">{k.label}</div>
          </div>
        ))}
      </div>

      {/* ── Gráficos fila 1 ── */}
      <div className="grid lg:grid-cols-[60%_40%] gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-slate-800 font-bold text-base">Tendencia de Inventario</h2>
              <p className="text-slate-500 text-xs">Stock total y movimientos — 6 meses</p>
            </div>
            <button onClick={exportFns[1]} className="flex items-center gap-1 text-blue-600 text-sm font-semibold hover:text-blue-700">
              <Download size={14} /> Exportar
            </button>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid #E2E8F0", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
              <Legend />
              <Line type="monotone" dataKey="entradas"  name="Entradas"    stroke="#2563EB" strokeWidth={2.5} dot={{ fill: "#2563EB", r: 4 }} />
              <Line type="monotone" dataKey="salidas"   name="Salidas"     stroke="#DC2626" strokeWidth={2.5} dot={{ fill: "#DC2626", r: 4 }} />
              <Line type="monotone" dataKey="stock"     name="Stock Total" stroke="#16A34A" strokeWidth={2.5} strokeDasharray="5 5" dot={{ fill: "#16A34A", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-slate-800 font-bold text-base">Por Categoría</h2>
              <p className="text-slate-500 text-xs">Distribución de unidades</p>
            </div>
            <button onClick={exportFns[2]} className="flex items-center gap-1 text-blue-600 text-sm font-semibold hover:text-blue-700">
              <Download size={14} /> CSV
            </button>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categories} cx="50%" cy="50%" outerRadius={70} dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                {categories.map(entry => <Cell key={entry.name} fill={entry.fill} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "white", border: "1px solid #E2E8F0", borderRadius: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2 justify-center">
            {categories.map(c => (
              <div key={c.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c.fill }} />
                <span className="text-slate-500 text-xs">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Gráficos fila 2 ── */}
      <div className="grid lg:grid-cols-[55%_45%] gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-slate-800 font-bold text-base">Top Productos por Movimiento</h2>
              <p className="text-slate-500 text-xs">Unidades movidas en el período</p>
            </div>
            <button onClick={exportFns[3]} className="flex items-center gap-1 text-blue-600 text-sm font-semibold hover:text-blue-700">
              <Download size={14} /> CSV
            </button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topProducts} layout="vertical" barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="product" type="category" width={160} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid #E2E8F0", borderRadius: "12px" }} />
              <Bar dataKey="movement" name="Movimiento" fill="#2563EB" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-slate-800 font-bold text-base mb-5">Estado del Inventario</h2>
          <div className="flex flex-col gap-3">
            {(["ok","low","critical","excess"] as const).map(s => {
              const count = statusCounts[s];
              const total = inventory.length || 1;
              const pct   = (count / total) * 100;
              const colors = { ok: "#16A34A", low: "#D97706", critical: "#DC2626", excess: "#2563EB" };
              return (
                <div key={s}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={s} />
                      <span className="text-slate-500 text-xs">{count} productos</span>
                    </div>
                    <span className="text-slate-600 text-xs font-bold">{pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: colors[s] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Cards de exportar ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-slate-800 font-bold text-base mb-5">Exportar Reportes</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {REPORT_CARDS.map((card, idx) => (
            <button key={card.label} onClick={exportFns[idx]}
              className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 hover:border-blue-100 hover:shadow-md hover:-translate-y-0.5 transition-all text-left">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: card.bg }}>
                <card.icon size={20} style={{ color: card.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-slate-800 font-semibold text-sm truncate">{card.label}</div>
                <div className="text-slate-500 text-xs">{card.sub}</div>
              </div>
              <Download size={15} className="text-slate-300 flex-shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* ── Historial de cambios ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-slate-800 font-bold text-base">Historial de Cambios</h2>
            <p className="text-slate-500 text-xs">Actividad reciente del sistema</p>
          </div>
          <button onClick={() => setLogModal(true)} className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:text-blue-700">
            Ver todo <ArrowRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: "#F8FAFF" }}>
                {["Fecha","Usuario","Acción","Producto/Proceso","Detalle"].map(h => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CHANGE_LOG.slice(0, 5).map((log, i) => (
                <tr key={i} className={`border-t border-slate-50 hover:bg-slate-50/60 transition-colors ${i % 2 === 1 ? "bg-slate-50/30" : ""}`}>
                  <td className="px-5 py-3.5 text-slate-500 text-xs">{log.date}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-[10px] font-bold">
                        {log.user.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="text-slate-700 text-sm font-medium">{log.user}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${log.action === "Alta" ? "bg-green-50 text-green-700" : log.action === "Reconstrucción" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700 font-medium text-sm">{log.product}</td>
                  <td className="px-5 py-3.5 text-slate-500 text-sm">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
