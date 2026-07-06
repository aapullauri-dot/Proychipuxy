import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "motion/react";
import {
  Package, AlertTriangle, TrendingUp, TrendingDown,
  RefreshCw, BarChart3, ArrowRight, CheckCircle, DollarSign,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { api, InventoryItem, MonthlyMovement, UserInfo } from "../lib/api";
import { AppPage } from "../lib/types";

interface Props {
  navigate: (p: AppPage) => void;
  user: UserInfo;
}

export default function DashboardPage({ navigate, user }: Props) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [monthly,   setMonthly]   = useState<MonthlyMovement[]>([]);

  useEffect(() => {
    Promise.all([api.inventory.getAll(), api.reports.get()])
      .then(([inv, rep]) => {
        setInventory(inv);
        setMonthly(rep.monthlyMovement);
      })
      .catch(() => {});
  }, []);

  const totalProducts = inventory.length;
  const criticalCount = inventory.filter(i => i.status === "critical").length;
  const lowCount      = inventory.filter(i => i.status === "low").length;
  const totalValue    = inventory.reduce((s, i) => s + i.totalValue, 0);
  const okCount       = inventory.filter(i => i.status === "ok").length;
  const alerts        = inventory.filter(i => i.status === "critical" || i.status === "low").slice(0, 5);
  const recent        = inventory.slice(0, 6);

  const KPIS = [
    { icon: Package,      label: "Total de Productos",       value: totalProducts,                                              sub: `${inventory.length} registros`,                           trend: "up",   color: "#2563EB", bg: "#EEF3FF" },
    { icon: DollarSign,   label: "Valor Total Inventario",   value: `$${totalValue.toLocaleString()}`,                          sub: "USD valorizado",                                          trend: "up",   color: "#16A34A", bg: "#F0F7F4" },
    { icon: AlertTriangle,label: "Alertas Activas",          value: criticalCount + lowCount,                                   sub: `${criticalCount} críticos · ${lowCount} bajos`,           trend: "down", color: "#DC2626", bg: "#FEF2F2" },
    { icon: CheckCircle,  label: "Productos en Norma",       value: totalProducts ? `${Math.round((okCount / totalProducts) * 100)}%` : "—", sub: `${okCount} de ${totalProducts} productos`, trend: "up",   color: "#7C3AED", bg: "#F5F3FF" },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-full">
      {/* Banner de bienvenida con usuario real */}
      <div className="rounded-2xl p-6 flex items-center justify-between" style={{ background: "linear-gradient(135deg, #0D1B40 0%, #1B3584 100%)" }}>
        <div>
          <div className="text-white/60 text-sm mb-1">Buenos días</div>
          <div className="text-white font-extrabold text-2xl">{user.name}</div>
          <div className="text-white/55 text-sm mt-1 capitalize">
            {user.role} · PLASTEX S.A. · {new Date().toLocaleDateString("es-EC", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <button onClick={() => navigate("employee-inventory")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/20 text-white text-sm font-semibold hover:bg-white/25 transition-all">
            <Package size={16} /> Gestionar Inventario
          </button>
          <button onClick={() => navigate("employee-reports")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold hover:bg-white/15 transition-all border border-white/20">
            <BarChart3 size={16} /> Ver Reportes
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((kpi, i) => <KpiCard key={kpi.label} kpi={kpi} index={i} />)}
      </div>

      {/* Chart + Alertas */}
      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-slate-800 font-bold text-base">Movimiento Mensual de Inventario</h2>
              <p className="text-slate-500 text-xs mt-0.5">Entradas y salidas — últimos 6 meses</p>
            </div>
            <button onClick={() => navigate("employee-reports")} className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:text-blue-700">
              Ver completo <ArrowRight size={14} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthly} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#94A3B8", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid #E2E8F0", borderRadius: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
              <Bar dataKey="entradas" name="Entradas" fill="#2563EB" radius={[6, 6, 0, 0]} />
              <Bar dataKey="salidas"  name="Salidas"  fill="#E2E8F0" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-slate-800 font-bold text-base">Alertas de Inventario</h2>
              <p className="text-slate-500 text-xs mt-0.5">{alerts.length} items requieren atención</p>
            </div>
            <span className="px-2.5 py-1 bg-red-50 text-red-600 text-xs font-bold rounded-lg">{alerts.length} alertas</span>
          </div>
          <div className="flex flex-col gap-3">
            {alerts.length === 0
              ? <p className="text-slate-400 text-sm text-center py-6">✓ Sin alertas activas</p>
              : alerts.map(item => (
                <div key={item.id} className="flex items-start gap-3 p-3 rounded-xl" style={{ backgroundColor: item.status === "critical" ? "#FEF2F2" : "#FFFBEB" }}>
                  <AlertTriangle size={16} className={`flex-shrink-0 mt-0.5 ${item.status === "critical" ? "text-red-500" : "text-amber-500"}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-slate-800 font-semibold text-sm truncate">{item.product}</div>
                    <div className="text-slate-500 text-xs mt-0.5">Stock: <span className="font-bold">{item.quantity}</span> · Mínimo: {item.minStock}</div>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))
            }
          </div>
          <button onClick={() => navigate("employee-inventory")} className="w-full mt-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:border-blue-300 hover:text-blue-600 transition-all">
            Gestionar Inventarios
          </button>
        </div>
      </div>

      {/* Tabla reciente */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-slate-800 font-bold text-base">Inventario Reciente</h2>
            <p className="text-slate-500 text-xs mt-0.5">Últimas actualizaciones</p>
          </div>
          <button onClick={() => navigate("employee-inventory")} className="text-blue-600 text-sm font-semibold flex items-center gap-1 hover:text-blue-700">
            Ver todo <ArrowRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: "#F8FAFF" }}>
                {["ID", "Producto", "Categoría", "Cantidad", "Estado", "Actualizado"].map(h => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.length === 0
                ? <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400 text-sm">Cargando datos...</td></tr>
                : recent.map((item, i) => (
                  <tr key={item.id} className={`border-t border-slate-50 hover:bg-slate-50/60 transition-colors ${i % 2 === 1 ? "bg-slate-50/30" : ""}`}>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-500">{item.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-800 font-semibold text-sm">{item.product}</div>
                      <div className="text-slate-400 text-xs">{item.sku}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 text-sm">{item.category}</td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-800 font-bold text-sm">{item.quantity}</span>
                      <span className="text-slate-400 text-xs ml-1">{item.unit}</span>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">{item.lastUpdate}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Package,   label: "Nuevo Inventario",       sub: "Registrar nuevo registro",    page: "employee-inventory"       as AppPage, color: "#2563EB" },
          { icon: RefreshCw, label: "Reconstruir Inventario", sub: "Actualizar desde histórico",  page: "employee-reconstruction"  as AppPage, color: "#16A34A" },
          { icon: BarChart3, label: "Generar Reporte",        sub: "Exportar estadísticas",        page: "employee-reports"         as AppPage, color: "#7C3AED" },
        ].map(action => (
          <button key={action.label} onClick={() => navigate(action.page)} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-4 text-left">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: action.color + "15" }}>
              <action.icon size={20} style={{ color: action.color }} />
            </div>
            <div>
              <div className="text-slate-800 font-bold text-sm">{action.label}</div>
              <div className="text-slate-500 text-xs mt-0.5">{action.sub}</div>
            </div>
            <ArrowRight size={16} className="ml-auto text-slate-300" />
          </button>
        ))}
      </div>
    </div>
  );
}

function KpiCard({ kpi, index }: { kpi: { icon: React.ElementType; label: string; value: string | number; sub: string; trend: string; color: string; bg: string }; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: index * 0.08 }} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: kpi.bg }}>
          <kpi.icon size={20} style={{ color: kpi.color }} />
        </div>
        {kpi.trend === "up" ? <TrendingUp size={16} className="text-green-500" /> : <TrendingDown size={16} className="text-red-500" />}
      </div>
      <div className="text-2xl font-extrabold text-slate-800 mb-0.5">{kpi.value}</div>
      <div className="text-slate-800 font-semibold text-sm mb-0.5">{kpi.label}</div>
      <div className="text-slate-400 text-xs">{kpi.sub}</div>
    </motion.div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; text: string }> = {
    ok:       { label: "Normal",  bg: "#F0FDF4", text: "#16A34A" },
    low:      { label: "Bajo",    bg: "#FFFBEB", text: "#D97706" },
    critical: { label: "Crítico", bg: "#FEF2F2", text: "#DC2626" },
    excess:   { label: "Exceso",  bg: "#EFF6FF", text: "#2563EB" },
  };
  const s = map[status] ?? map.ok;
  return <span className="px-2.5 py-1 rounded-lg text-xs font-bold" style={{ backgroundColor: s.bg, color: s.text }}>{s.label}</span>;
}
