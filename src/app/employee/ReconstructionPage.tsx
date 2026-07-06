import { useState, useEffect } from "react";
import {
  ChevronRight, RefreshCw, Zap, AlertTriangle, TrendingUp, TrendingDown, CheckCircle, Clock, ArrowRight, Info, Loader2,
} from "lucide-react";
import { api, InventoryItem, ReconstructionRecord } from "../lib/api";
import { StatusBadge } from "./DashboardPage";

type Step = 1 | 2 | 3 | 4;

interface DiffItem extends InventoryItem {
  newQuantity: number;
  diff: number;
  diffPct: number;
  newStatus: InventoryItem["status"];
}

function calcStatus(qty: number, min: number, max: number): InventoryItem["status"] {
  if (qty <= 0) return "critical";
  if (qty < min * 0.3) return "critical";
  if (qty < min) return "low";
  if (qty > max) return "excess";
  return "ok";
}

export default function ReconstructionPage() {
  const [step, setStep] = useState<Step>(1);
  const [baseId, setBaseId] = useState<string>("INV-SNAPSHOT-MAY");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [generated, setGenerated] = useState<DiffItem[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [history, setHistory] = useState<ReconstructionRecord[]>([]);
  const [done, setDone] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    Promise.all([api.inventory.getAll(), api.reconstructions.getAll()])
      .then(([inv, hist]) => { setInventory(inv); setHistory(hist); })
      .finally(() => setLoadingData(false));
  }, []);

  const baseItems = inventory;

  const initQuantities = () => {
    const init: Record<string, number> = {};
    baseItems.forEach(i => { init[i.id] = i.quantity; });
    setQuantities(init);
    setStep(2);
  };

  const buildDiff = () => {
    const diffs: DiffItem[] = baseItems.map(item => {
      const newQty = quantities[item.id] ?? item.quantity;
      const diff = newQty - item.quantity;
      const diffPct = item.quantity === 0 ? 0 : (diff / item.quantity) * 100;
      return { ...item, newQuantity: newQty, diff, diffPct, newStatus: calcStatus(newQty, item.minStock, item.maxStock) };
    });
    setGenerated(diffs);
    setStep(3);
  };

  const finalize = () => {
    const changesCount = generated.filter(d => d.diff !== 0).length;
    const totalDiff = generated.reduce((s, d) => s + d.diff, 0);
    const totalOld = inventory.reduce((s, i) => s + i.quantity, 0);
    const pct = ((totalDiff / totalOld) * 100).toFixed(1);
    const newRecord: ReconstructionRecord = {
      id: `REC-${String(history.length + 1).padStart(3, "0")}`,
      date: new Date().toISOString().split("T")[0],
      baseInventory: baseId,
      createdBy: "Carlos Mendoza",
      changesCount,
      totalVariation: `${totalDiff >= 0 ? "+" : ""}${pct}%`,
      status: "completed",
    };
    setHistory([newRecord, ...history]);
    setStep(4);
    setDone(true);
  };

  const reset = () => { setStep(1); setQuantities({}); setGenerated([]); setDone(false); };

  const STEPS = ["Seleccionar Base", "Ingresar Datos", "Comparar", "Resultado"];

  return (
    <div className="flex flex-col gap-6 max-w-full">
      <div>
        <h1 className="text-slate-800 font-extrabold text-xl">Reconstrucción Inteligente de Inventarios</h1>
        <p className="text-slate-500 text-sm">Compara inventarios históricos con datos actuales y genera un inventario actualizado automáticamente.</p>
      </div>

      {/* Stepper */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center gap-0">
          {STEPS.map((s, i) => {
            const n = (i + 1) as Step;
            const active = step === n;
            const done2 = step > n;
            return (
              <div key={s} className="flex items-center flex-1">
                <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${active ? "text-white shadow-lg" : done2 ? "bg-green-500 text-white" : "bg-slate-100 text-slate-400"}`} style={active ? { background: "linear-gradient(135deg, #1B3584, #2563EB)" } : {}}>
                    {done2 ? <CheckCircle size={18} /> : n}
                  </div>
                  <span className={`text-xs font-medium whitespace-nowrap ${active ? "text-blue-600" : done2 ? "text-green-600" : "text-slate-400"}`}>{s}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 mb-5 ${done2 ? "bg-green-300" : "bg-slate-200"}`} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 1: Select base */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-slate-800 font-bold text-base mb-1">Paso 1: Seleccionar Inventario Base</h2>
          <p className="text-slate-500 text-sm mb-6">Elige el inventario histórico que servirá como punto de partida para la reconstrucción.</p>
          <div className="grid gap-3 mb-6">
            {[
              { id: "INV-SNAPSHOT-MAY", label: "Inventario Mayo 2026", items: 15, date: "2026-05-31" },
              { id: "INV-SNAPSHOT-ABR", label: "Inventario Abril 2026", items: 14, date: "2026-04-30" },
              { id: "INV-SNAPSHOT-MAR", label: "Inventario Marzo 2026", items: 14, date: "2026-03-31" },
            ].map(opt => (
              <label key={opt.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${baseId === opt.id ? "border-blue-500 bg-blue-50/40" : "border-slate-200 hover:border-blue-200"}`}>
                <input type="radio" className="accent-blue-600" checked={baseId === opt.id} onChange={() => setBaseId(opt.id)} />
                <div className="flex-1">
                  <div className="text-slate-800 font-semibold text-sm">{opt.label}</div>
                  <div className="text-slate-500 text-xs">{opt.items} productos · {opt.date}</div>
                </div>
                {baseId === opt.id && <CheckCircle size={18} className="text-blue-600" />}
              </label>
            ))}
          </div>
          <button onClick={initQuantities} className="flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all hover:scale-105 hover:shadow-lg" style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>
            Continuar <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Step 2: Enter current data */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-slate-800 font-bold text-base mb-1">Paso 2: Ingresar Cantidades Actuales</h2>
            <p className="text-slate-500 text-sm">Ingresa la cantidad actual en físico para cada producto. Los campos pre-cargados muestran el valor del inventario base.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: "#F8FAFF" }}>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase">Producto</th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase">Categoría</th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase">Inventario Base</th>
                  <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase">Cantidad Actual</th>
                </tr>
              </thead>
              <tbody>
                {baseItems.map((item, i) => (
                  <tr key={item.id} className={`border-t border-slate-50 ${i % 2 === 1 ? "bg-slate-50/30" : ""}`}>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-800 font-semibold text-sm">{item.product}</div>
                      <div className="text-slate-400 text-xs font-mono">{item.sku}</div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 text-sm">{item.category}</td>
                    <td className="px-5 py-3.5">
                      <span className="text-slate-600 font-bold">{item.quantity}</span>
                      <span className="text-slate-400 text-xs ml-1">{item.unit}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <input
                        type="number"
                        min={0}
                        value={quantities[item.id] ?? item.quantity}
                        onChange={e => setQuantities({ ...quantities, [item.id]: Number(e.target.value) })}
                        className="w-24 px-3 py-2 rounded-lg border border-slate-200 text-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:border-blue-400 transition-all text-center"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-5 border-t border-slate-100 flex gap-3">
            <button onClick={() => setStep(1)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold">Volver</button>
            <button onClick={buildDiff} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:shadow-lg" style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>
              <Zap size={16} /> Analizar Diferencias
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Compare */}
      {step === 3 && (
        <div className="flex flex-col gap-5">
          {/* Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Sin cambios", val: generated.filter(d => d.diff === 0).length, color: "#64748B", bg: "#F8FAFF" },
              { label: "Incrementos", val: generated.filter(d => d.diff > 0).length, color: "#16A34A", bg: "#F0FDF4" },
              { label: "Decrementos", val: generated.filter(d => d.diff < 0).length, color: "#DC2626", bg: "#FEF2F2" },
              { label: "Nuevas alertas", val: generated.filter(d => d.newStatus !== "ok").length, color: "#D97706", bg: "#FFFBEB" },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm">
                <div className="text-2xl font-extrabold" style={{ color: s.color }}>{s.val}</div>
                <div className="text-slate-500 text-sm">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-slate-800 font-bold text-base">Comparativa Detallada</h2>
                <p className="text-slate-500 text-xs">Solo se muestran los {generated.filter(d => d.diff !== 0).length} registros con cambios</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-100 rounded-lg">
                <Info size={14} className="text-blue-600" />
                <span className="text-blue-700 text-xs font-medium">Revisa antes de generar</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: "#F8FAFF" }}>
                    {["Producto", "Anterior", "Actual", "Diferencia", "% Variación", "Estado Nuevo", "Sugerencia"].map(h => (
                      <th key={h} className="px-4 py-3.5 text-left text-xs font-bold text-slate-500 uppercase whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {generated.filter(d => d.diff !== 0).map((d, i) => (
                    <tr key={d.id} className={`border-t border-slate-50 ${i % 2 === 1 ? "bg-slate-50/30" : ""}`}>
                      <td className="px-4 py-3.5">
                        <div className="text-slate-800 font-semibold text-sm">{d.product}</div>
                        <div className="text-slate-400 text-xs">{d.category}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-bold text-sm">{d.quantity}</td>
                      <td className="px-4 py-3.5 text-slate-800 font-bold text-sm">{d.newQuantity}</td>
                      <td className="px-4 py-3.5">
                        <span className={`flex items-center gap-1 font-bold text-sm ${d.diff > 0 ? "text-green-600" : "text-red-600"}`}>
                          {d.diff > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          {d.diff > 0 ? "+" : ""}{d.diff}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`text-sm font-bold ${d.diff > 0 ? "text-green-600" : "text-red-600"}`}>
                          {d.diff > 0 ? "+" : ""}{d.diffPct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5"><StatusBadge status={d.newStatus} /></td>
                      <td className="px-4 py-3.5">
                        {d.newStatus === "critical" && <span className="text-xs text-red-600 font-semibold">⚠ Reordenar urgente</span>}
                        {d.newStatus === "low" && <span className="text-xs text-amber-600 font-semibold">↑ Reponer pronto</span>}
                        {d.newStatus === "excess" && <span className="text-xs text-blue-600 font-semibold">↓ Reducir pedidos</span>}
                        {d.newStatus === "ok" && <span className="text-xs text-green-600">✓ OK</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-5 border-t border-slate-100 flex gap-3">
              <button onClick={() => setStep(2)} className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold">Volver</button>
              <button onClick={finalize} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:shadow-lg" style={{ background: "linear-gradient(135deg, #16A34A, #15803D)" }}>
                <RefreshCw size={16} /> Generar Inventario Actualizado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Success */}
      {step === 4 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-green-50"><CheckCircle size={40} className="text-green-600" /></div>
          <h2 className="text-slate-800 font-extrabold text-2xl mb-2">¡Inventario Reconstruido!</h2>
          <p className="text-slate-500 mb-2">{generated.filter(d => d.diff !== 0).length} registros actualizados.</p>
          <p className="text-slate-400 text-sm mb-8">El nuevo inventario fue guardado y puede consultarse en Gestión de Inventarios.</p>
          <button onClick={reset} className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-white font-semibold mx-auto transition-all hover:scale-105 hover:shadow-lg" style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>
            <RefreshCw size={17} /> Nueva Reconstrucción
          </button>
        </div>
      )}

      {/* History */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-slate-800 font-bold text-base">Historial de Reconstrucciones</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: "#F8FAFF" }}>
                {["ID", "Fecha", "Inventario Base", "Creado por", "Cambios", "Variación Total", "Estado"].map(h => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-slate-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((rec, i) => (
                <tr key={rec.id} className={`border-t border-slate-50 hover:bg-slate-50/60 transition-colors ${i % 2 === 1 ? "bg-slate-50/30" : ""}`}>
                  <td className="px-5 py-3.5 text-xs font-mono text-slate-500">{rec.id}</td>
                  <td className="px-5 py-3.5 text-slate-600 text-sm">{rec.date}</td>
                  <td className="px-5 py-3.5 text-slate-700 font-medium text-sm">{rec.baseInventory}</td>
                  <td className="px-5 py-3.5 text-slate-600 text-sm">{rec.createdBy}</td>
                  <td className="px-5 py-3.5 text-slate-800 font-bold text-sm">{rec.changesCount}</td>
                  <td className="px-5 py-3.5">
                    <span className={`font-bold text-sm ${rec.totalVariation.startsWith("+") ? "text-green-600" : "text-red-600"}`}>{rec.totalVariation}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-bold">Completado</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
