import { useState, useEffect, useRef } from "react";
import {
  Search, Plus, Edit2, Trash2, Download, X, CheckCircle,
  AlertTriangle, ChevronDown, Loader2, RefreshCw, History,
  TrendingUp, TrendingDown, ChevronRight,
} from "lucide-react";
import { api, InventoryItem, StockMovement } from "../lib/api";
import { CATALOG, CATALOG_CATEGORIES, UNITS, CatalogProduct } from "../lib/catalog";
import { exportInventoryExcel, exportMovementsExcel } from "../lib/excel";
import { StatusBadge } from "./DashboardPage";
import { session } from "../lib/api";


// SKU automático: 3 letras de categoría + 3 letras de unidad + 3 letras de producto + contador
let _skuCounter = 1;
function generateSKU(category: string, unit: string, product: string): string {
  const cat  = (category || "GEN").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase().padEnd(3, "X");
  const un   = (unit     || "UNI").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase().padEnd(3, "X");
  const prod = (product  || "PRD").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase().padEnd(3, "X");
  const num  = String(_skuCounter++).padStart(3, "0");
  return `${cat}-${un}-${prod}-${num}`;
}

// ── Constantes ────────────────────────────────────────────────────────────
const ALL_CATS = ["Todos", ...CATALOG_CATEGORIES];
const BLANK = (): Omit<InventoryItem, "id"> => ({
  product: "", sku: "", category: CATALOG_CATEGORIES[0],
  quantity: 0, minStock: 0, maxStock: 0,
  location: "", lastUpdate: new Date().toISOString().split("T")[0],
  status: "ok", unitPrice: 0, totalValue: 0, supplier: "", unit: "Unidad",
});

type ModalType = "create" | "edit" | "delete" | "restock" | "stockout" | "history" | null;

export default function InventoryPage() {
  const [items,     setItems]     = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState<string | null>(null);
  const [search,    setSearch]    = useState("");
  const [catFilter, setCatFilter] = useState("Todos");
  const [stFilter,  setStFilter]  = useState("Todos");
  const [modal,     setModal]     = useState<ModalType>(null);
  const [selected,  setSelected]  = useState<InventoryItem | null>(null);
  const [form,      setForm]      = useState<Omit<InventoryItem, "id">>(BLANK());
  const [saving,    setSaving]    = useState(false);
  const [page,      setPage]      = useState(1);
  const [restockQty,  setRestockQty]  = useState(0);
  const [restockNote, setRestockNote] = useState("");
  const [outQty,      setOutQty]      = useState(0);
  const [outReason,   setOutReason]   = useState("");
  const [outNote,     setOutNote]     = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [showProductDD, setShowProductDD] = useState(false);
  const productRef = useRef<HTMLDivElement>(null);
  const PER_PAGE = 8;
  const currentUser = session.getUser();

  useEffect(() => {
    Promise.all([api.inventory.getAll(), api.movements.getAll()])
      .then(([inv, mov]) => { setItems(inv); setMovements(mov); })
      .catch(() => setError("No se pudo conectar con el servidor"))
      .finally(() => setLoading(false));
  }, []);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (productRef.current && !productRef.current.contains(e.target as Node))
        setShowProductDD(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const refresh = () =>
    Promise.all([api.inventory.getAll(), api.movements.getAll()])
      .then(([inv, mov]) => { setItems(inv); setMovements(mov); });

  // Filtros
  const filtered = items.filter(i => {
    const s = search.toLowerCase();
    const mS = !s || i.product.toLowerCase().includes(s) || i.sku.toLowerCase().includes(s) || i.id.toLowerCase().includes(s);
    const mC = catFilter === "Todos" || i.category === catFilter;
    const mSt = stFilter === "Todos" || i.status === stFilter;
    return mS && mC && mSt;
  });
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Catálogo filtrado por búsqueda en el ComboBox
  const catalogFiltered: CatalogProduct[] = CATALOG.filter(p =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  ).slice(0, 12);

  const calcStatus = (qty: number, min: number, max: number): InventoryItem["status"] => {
    if (qty <= 0)         return "critical";
    if (qty < min * 0.3)  return "critical";
    if (qty < min)        return "low";
    if (qty > max)        return "excess";
    return "ok";
  };

  const selectProduct = (p: CatalogProduct) => {
    setForm(f => ({ ...f, product: p.name, category: p.category, unit: p.defaultUnit }));
    setProductSearch(p.name);
    setShowProductDD(false);
  };

  const openCreate  = () => { setForm(BLANK()); setProductSearch(""); setModal("create"); };
  const openEdit    = (item: InventoryItem) => { setSelected(item); setForm({ ...item }); setProductSearch(item.product); setModal("edit"); };
  const openDelete  = (item: InventoryItem) => { setSelected(item); setModal("delete"); };
  const openRestock  = (item: InventoryItem) => { setSelected(item); setRestockQty(0); setRestockNote(""); setModal("restock"); };
  const openStockOut = (item: InventoryItem) => { setSelected(item); setOutQty(0); setOutReason(""); setOutNote(""); setModal("stockout"); };
  const openHistory = (item: InventoryItem) => { setSelected(item); setModal("history"); };

  const handleSave = async () => {
    if (!form.product.trim()) { alert("El nombre del producto es requerido."); return; }
    setSaving(true);
    const qty       = Number(form.quantity);
    const totalValue = qty * form.unitPrice;
    const status    = calcStatus(qty, form.minStock, form.maxStock);
    try {
      if (modal === "create") {
        const newId = `INV-${String(Date.now()).slice(-5)}`;
        const generatedSKU = generateSKU(form.category, form.unit, form.product);
        await api.inventory.create({ ...form, sku: generatedSKU, quantity: qty, id: newId, totalValue, status,
          lastUpdate: new Date().toISOString().split("T")[0] });
      } else if (modal === "edit" && selected) {
        await api.inventory.update(selected.id, {
          ...form, quantity: qty, totalValue, status,
          lastUpdate: new Date().toISOString().split("T")[0],
          _lastUser: currentUser?.name ?? "Sistema",
        } as any);
      }
      await refresh();
      setModal(null);
    } catch { alert("Error al guardar. Verifica la conexión."); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setSaving(true);
    try { await api.inventory.delete(selected.id); await refresh(); setModal(null); }
    catch { alert("Error al eliminar."); }
    finally { setSaving(false); }
  };

  const handleRestock = async () => {
    if (!selected || restockQty <= 0) { alert("Ingresa una cantidad válida."); return; }
    setSaving(true);
    try {
      await api.inventory.restock(selected.id, restockQty, restockNote, currentUser?.name ?? "Sistema");
      await refresh();
      setModal(null);
    } catch { alert("Error al reponer stock."); }
    finally { setSaving(false); }
  };

  const handleStockOut = async () => {
    if (!selected || outQty <= 0) { alert("Ingresa una cantidad válida."); return; }
    if (!outReason) { alert("Selecciona el motivo de la salida."); return; }
    if (outQty > selected.quantity) { alert(`Stock insuficiente. Disponible: ${selected.quantity} ${selected.unit}`); return; }
    setSaving(true);
    try {
      const newQty = selected.quantity - outQty;
      const newStatus =
        newQty <= 0                     ? "critical" :
        newQty < selected.minStock * 0.3 ? "critical" :
        newQty < selected.minStock       ? "low"      :
        newQty > selected.maxStock       ? "excess"   : "ok";

      await api.inventory.update(selected.id, {
        quantity:    newQty,
        totalValue:  newQty * selected.unitPrice,
        status:      newStatus,
        lastUpdate:  new Date().toISOString().split("T")[0],
        _lastUser:   currentUser?.name ?? "Sistema",
      } as any);

      await refresh();
      setModal(null);
    } catch { alert("Error al registrar la salida."); }
    finally { setSaving(false); }
  };

  const itemMovements = movements.filter(m => m.productId === selected?.id);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <Loader2 size={36} className="text-blue-500 animate-spin" />
      <p className="text-slate-500 text-sm">Cargando inventario...</p>
    </div>
  );
  if (error) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <AlertTriangle size={36} className="text-red-400" />
      <p className="text-slate-600 font-semibold">{error}</p>
      <button onClick={() => window.location.reload()} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Reintentar</button>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">

      {/* ── KPI strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard val={items.length}                                                   label="Total productos"              sub="en inventario"              color="#2563EB" bg="#EEF3FF" />
        <KpiCard val={`$${items.reduce((s,i)=>s+i.totalValue,0).toLocaleString()}`}  label="Valor total"                  sub="USD valorizado"             color="#16A34A" bg="#F0FDF4" />
        <KpiCard val={items.filter(i=>i.status!=="ok").length}                        label="Productos con alerta"         sub="bajo stock o exceso"        color="#DC2626" bg="#FEF2F2" alert />
        <KpiCard val={movements.length}                                               label="Movimientos registrados"      sub="entradas y salidas"         color="#7C3AED" bg="#F5F3FF" />
      </div>

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-slate-800 font-extrabold text-xl">Gestión de Inventarios</h1>
          <p className="text-slate-500 text-sm">{items.length} productos · <span className="text-green-600 font-medium">MongoDB</span></p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => exportInventoryExcel(items)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:border-green-400 hover:text-green-700 transition-all">
            <Download size={15} /> Excel
          </button>
          <button onClick={() => exportMovementsExcel(movements)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:border-blue-300 hover:text-blue-600 transition-all">
            <History size={15} /> Movimientos
          </button>
          <button onClick={openCreate}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-sm font-semibold hover:scale-105 hover:shadow-lg transition-all"
            style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>
            <Plus size={15} /> Nuevo Registro
          </button>
        </div>
      </div>

      {/* ── Filtros ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Buscar por nombre, SKU o ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
          </div>
          <SelF label="Categoría" value={catFilter} opts={ALL_CATS} onChange={v => { setCatFilter(v); setPage(1); }} />
          <SelF label="Estado" value={stFilter} opts={["Todos","ok","low","critical","excess"]}
            labels={["Todos","Normal","Bajo","Crítico","Exceso"]} onChange={v => { setStFilter(v); setPage(1); }} />
        </div>
        {(search || catFilter !== "Todos" || stFilter !== "Todos") && (
          <div className="mt-3 flex items-center gap-2">
            <span className="text-slate-500 text-xs">{filtered.length} resultado{filtered.length !== 1 ? "s" : ""}</span>
            <button onClick={() => { setSearch(""); setCatFilter("Todos"); setStFilter("Todos"); setPage(1); }}
              className="text-blue-600 text-xs font-semibold hover:text-blue-700">Limpiar</button>
          </div>
        )}
      </div>

      {/* ── Tabla ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: "#F8FAFF" }}>
                {["ID","Producto / SKU","Categoría","Cantidad","Mín / Máx","Valor Total","Ubicación","Estado","Acciones"].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0
                ? <tr><td colSpan={9} className="px-4 py-16 text-center text-slate-400 text-sm">No se encontraron resultados</td></tr>
                : paginated.map((item, i) => (
                  <tr key={item.id} className={`border-t border-slate-50 hover:bg-blue-50/20 transition-colors ${i % 2 === 1 ? "bg-slate-50/20" : ""}`}>
                    <td className="px-4 py-3 text-xs font-mono text-slate-500">{item.id}</td>
                    <td className="px-4 py-3 min-w-[180px]">
                      <div className="text-slate-800 font-semibold text-sm leading-snug">{item.product}</div>
                      <div className="text-slate-400 text-xs font-mono">{item.sku}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-sm whitespace-nowrap">{item.category}</td>
                    <td className="px-4 py-3">
                      <span className="text-slate-800 font-bold text-sm">{item.quantity}</span>
                      <span className="text-slate-400 text-xs ml-1">{item.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      <span className="font-medium">{item.minStock}</span> / <span>{item.maxStock}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-800 font-semibold text-sm whitespace-nowrap">${item.totalValue.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-500 text-sm whitespace-nowrap">{item.location}</td>
                    <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <ActionBtn icon={<TrendingUp  size={13} />} title="Reponer stock"  color="green"  onClick={() => openRestock(item)} />
                        <ActionBtn icon={<TrendingDown size={13} />} title="Salida de stock" color="red"    onClick={() => openStockOut(item)} />
                        <ActionBtn icon={<History size={13} />}    title="Ver historial"   color="purple" onClick={() => openHistory(item)} />
                        <ActionBtn icon={<Edit2 size={13} />}      title="Editar"          color="blue"   onClick={() => openEdit(item)} />
                        <ActionBtn icon={<Trash2 size={13} />}     title="Eliminar"        color="red"    onClick={() => openDelete(item)} />
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="px-4 py-3.5 border-t border-slate-100 flex items-center justify-between">
            <span className="text-slate-500 text-xs">{filtered.length} registros · Página {page} de {totalPages}</span>
            <div className="flex gap-1">
              <button disabled={page === 1} onClick={() => setPage(p => p-1)}
                className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200 text-slate-600 disabled:opacity-40 hover:border-blue-300 transition-all">← Anterior</button>
              {Array.from({ length: totalPages }, (_, i) => i+1).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${page===n ? "border-blue-500 text-white" : "border-slate-200 text-slate-600 hover:border-blue-300"}`}
                  style={page===n ? { background: "linear-gradient(135deg, #1B3584, #2563EB)" } : {}}>{n}</button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p+1)}
                className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200 text-slate-600 disabled:opacity-40 hover:border-blue-300 transition-all">Siguiente →</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modal Crear / Editar ── */}
      {(modal === "create" || modal === "edit") && (
        <Modal title={modal === "create" ? "Nuevo Registro de Inventario" : "Editar Registro"} onClose={() => setModal(null)}>
          <div className="grid grid-cols-2 gap-4">

            {/* ComboBox de producto */}
            <div className="col-span-2" ref={productRef}>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">Producto <span className="text-red-500">*</span> <span className="text-slate-400 font-normal text-xs">(escribe libremente o elige del catálogo)</span></label>
              <div className="relative">
                <input
                  value={productSearch}
                  onChange={e => { setProductSearch(e.target.value); setShowProductDD(true); setForm(f => ({ ...f, product: e.target.value })); }}
                  onFocus={() => setShowProductDD(true)}
                  placeholder="Escribe o busca en el catálogo PLASTEX..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all pr-10"
                />
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                {showProductDD && catalogFiltered.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-white rounded-xl border border-slate-200 shadow-xl max-h-52 overflow-y-auto">
                    {catalogFiltered.map(p => (
                      <button key={p.name} type="button" onClick={() => selectProduct(p)}
                        className="w-full px-4 py-2.5 text-left hover:bg-blue-50 flex items-center justify-between border-b border-slate-50 last:border-0">
                        <div>
                          <div className="text-slate-800 text-sm font-medium">{p.name}</div>
                          <div className="text-slate-400 text-xs">{p.defaultUnit}</div>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 whitespace-nowrap">{p.category}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Unidad de medida */}
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">Unidad de medida</label>
              <select value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 bg-white">
                {UNITS.map(u => <option key={u}>{u}</option>)}
              </select>
            </div>

            {/* Categoría */}
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">Categoría</label>
              <select
                value={CATALOG_CATEGORIES.includes(form.category) ? form.category : "Otro"}
                onChange={e => {
                  if (e.target.value === "Otro") setForm(f => ({ ...f, category: "" }));
                  else setForm(f => ({ ...f, category: e.target.value }));
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 bg-white">
                {CATALOG_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                <option value="Otro">Otro (escribir)</option>
              </select>
              {!CATALOG_CATEGORIES.includes(form.category) && (
                <input
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  placeholder="Escribe la categoría..."
                  className="w-full mt-2 px-3 py-2.5 rounded-xl border border-blue-300 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
                  autoFocus
                />
              )}
            </div>

            <FF label={`Cantidad (${form.unit})`} type="number" value={String(form.quantity)} onChange={v => setForm(f => ({ ...f, quantity: Number(v) }))} />
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">SKU <span className="text-slate-400 font-normal text-xs">(generado automáticamente)</span></label>
              <div className="w-full px-3 py-2.5 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 text-sm font-mono">
                {generateSKU(form.category, form.unit, form.product)}
              </div>
            </div>
            <FF label={`Stock mínimo (${form.unit})`} type="number" value={String(form.minStock)} onChange={v => setForm(f => ({ ...f, minStock: Number(v) }))} />
            <FF label={`Stock máximo (${form.unit})`} type="number" value={String(form.maxStock)} onChange={v => setForm(f => ({ ...f, maxStock: Number(v) }))} />
            <FF label="Precio unitario ($)" type="number" value={String(form.unitPrice)} onChange={v => setForm(f => ({ ...f, unitPrice: Number(v) }))} />
            <FF label="Proveedor" value={form.supplier} onChange={v => setForm(f => ({ ...f, supplier: v }))} />
            <FF label="Ubicación en bodega" value={form.location} onChange={v => setForm(f => ({ ...f, location: v }))} span={2} />
          </div>

          {/* Preview de estado calculado */}
          <div className="mt-4 p-3 bg-slate-50 rounded-xl flex items-center gap-3">
            <StatusBadge status={calcStatus(Number(form.quantity), form.minStock, form.maxStock)} />
            <div className="text-slate-500 text-xs flex flex-col gap-0.5"><span>Estado calculado automáticamente · Valor total: <span className="font-bold text-slate-700">${(Number(form.quantity) * form.unitPrice).toLocaleString()}</span></span><span>SKU: <span className="font-mono font-bold text-slate-700">{generateSKU(form.category, form.unit, form.product)}</span></span></div>
          </div>

          <div className="flex gap-3 mt-5">
            <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all"
              style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
              {modal === "create" ? "Guardar Registro" : "Actualizar Registro"}
            </button>
          </div>
        </Modal>
      )}

      {/* ── Modal Reposición de Stock ── */}
      {modal === "restock" && selected && (
        <Modal title="Reponer Stock" onClose={() => setModal(null)} width="max-w-md">
          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl mb-5">
            <TrendingUp size={20} className="text-blue-600" />
            <div>
              <div className="text-slate-800 font-bold text-sm">{selected.product}</div>
              <div className="text-slate-500 text-xs">Stock actual: <span className="font-bold text-slate-700">{selected.quantity} {selected.unit}</span></div>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">Cantidad a ingresar ({selected.unit}) <span className="text-red-500">*</span></label>
              <input type="number" min={1} value={restockQty} onChange={e => setRestockQty(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
            </div>
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">Observaciones (opcional)</label>
              <textarea value={restockNote} onChange={e => setRestockNote(e.target.value)} rows={2}
                placeholder="Ej: Compra de emergencia, proveedor XYZ..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all resize-none" />
            </div>
            {restockQty > 0 && (
              <div className="p-3 bg-green-50 border border-green-100 rounded-xl flex items-center gap-3">
                <CheckCircle size={16} className="text-green-600" />
                <span className="text-green-700 text-sm">
                  Nuevo stock: <span className="font-bold">{selected.quantity} + {restockQty} = {selected.quantity + restockQty} {selected.unit}</span>
                </span>
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
            <button onClick={handleRestock} disabled={saving || restockQty <= 0}
              className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all"
              style={{ background: "linear-gradient(135deg, #16A34A, #15803D)" }}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <TrendingUp size={16} />}
              Confirmar Entrada
            </button>
          </div>
        </Modal>
      )}


      {/* ── Modal Salida de Stock ── */}
      {modal === "stockout" && selected && (
        <Modal title="Registrar Salida de Stock" onClose={() => setModal(null)} width="max-w-md">
          <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl mb-5">
            <TrendingDown size={20} className="text-red-600" />
            <div>
              <div className="text-slate-800 font-bold text-sm">{selected.product}</div>
              <div className="text-slate-500 text-xs">Stock disponible: <span className="font-bold text-slate-700">{selected.quantity} {selected.unit}</span></div>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            {/* Motivo */}
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-2">Motivo de la salida <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: "Venta",       icon: "🛒" },
                  { val: "Daño",        icon: "⚠️" },
                  { val: "Pérdida",     icon: "🔍" },
                  { val: "Devolución",  icon: "↩️" },
                  { val: "Consumo interno", icon: "🏭" },
                  { val: "Vencimiento", icon: "📅" },
                  { val: "Ajuste de inventario", icon: "📋" },
                  { val: "Otro",        icon: "📝" },
                ].map(r => (
                  <button key={r.val} type="button" onClick={() => setOutReason(r.val)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all text-left ${outReason === r.val ? "border-red-500 bg-red-50 text-red-700" : "border-slate-200 text-slate-600 hover:border-red-200 hover:bg-red-50/30"}`}>
                    <span>{r.icon}</span>
                    <span>{r.val}</span>
                  </button>
                ))}
              </div>
            </div>
            {/* Cantidad */}
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">Cantidad a descontar ({selected.unit}) <span className="text-red-500">*</span></label>
              <input type="number" min={1} max={selected.quantity} value={outQty} onChange={e => setOutQty(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-red-400 transition-all" />
            </div>
            {/* Observaciones */}
            <div>
              <label className="text-slate-600 text-sm font-semibold block mb-1.5">Observaciones (opcional)</label>
              <textarea value={outNote} onChange={e => setOutNote(e.target.value)} rows={2}
                placeholder="Ej: Factura #1234, reportado por supervisor..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-red-400 transition-all resize-none" />
            </div>
            {/* Preview */}
            {outQty > 0 && outReason && (
              <div className={`p-3 rounded-xl flex items-center gap-3 border ${outQty > selected.quantity ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-100"}`}>
                {outQty > selected.quantity
                  ? <><AlertTriangle size={16} className="text-red-500" /><span className="text-red-600 text-sm font-medium">Stock insuficiente. Disponible: {selected.quantity} {selected.unit}</span></>
                  : <><TrendingDown size={16} className="text-slate-500" /><span className="text-slate-600 text-sm">Nuevo stock: <span className="font-bold text-slate-800">{selected.quantity} - {outQty} = {selected.quantity - outQty} {selected.unit}</span> · Motivo: <span className="font-semibold">{outReason}</span></span></>
                }
              </div>
            )}
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
            <button onClick={handleStockOut} disabled={saving || outQty <= 0 || !outReason || outQty > selected.quantity}
              className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all"
              style={{ background: "linear-gradient(135deg, #DC2626, #B91C1C)" }}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <TrendingDown size={16} />}
              Confirmar Salida
            </button>
          </div>
        </Modal>
      )}

      {/* ── Modal Historial de movimientos ── */}
      {modal === "history" && selected && (
        <Modal title={`Historial — ${selected.product}`} onClose={() => setModal(null)}>
          <div className="flex items-center gap-3 mb-5">
            <StatusBadge status={selected.status} />
            <span className="text-slate-500 text-sm">Stock actual: <span className="font-bold text-slate-700">{selected.quantity} {selected.unit}</span></span>
          </div>
          {itemMovements.length === 0
            ? <p className="text-center text-slate-400 py-10 text-sm">Sin movimientos registrados aún.</p>
            : <div className="overflow-y-auto max-h-80">
                <table className="w-full text-sm">
                  <thead><tr style={{ backgroundColor: "#F8FAFF" }}>
                    {["Tipo","Cantidad","Anterior","Nuevo","Usuario","Fecha","Hora","Obs."].map(h => (
                      <th key={h} className="px-3 py-2.5 text-left text-[11px] font-bold text-slate-500 uppercase whitespace-nowrap">{h}</th>
                    ))}
                  </tr></thead>
                  <tbody>
                    {itemMovements.map((m, i) => (
                      <tr key={i} className={`border-t border-slate-50 ${i%2===1?"bg-slate-50/30":""}`}>
                        <td className="px-3 py-2.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${m.type==="entrada"?"bg-green-50 text-green-700":"bg-red-50 text-red-600"}`}>
                            {m.type==="entrada" ? <TrendingUp size={11}/> : <TrendingDown size={11}/>}
                            {m.type==="entrada" ? "Entrada" : "Salida"}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 font-bold text-slate-800">{m.quantity} {m.unit}</td>
                        <td className="px-3 py-2.5 text-slate-500">{m.prevStock}</td>
                        <td className="px-3 py-2.5 font-semibold text-slate-700">{m.newStock}</td>
                        <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">{m.user}</td>
                        <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{m.date}</td>
                        <td className="px-3 py-2.5 text-slate-500">{m.time}</td>
                        <td className="px-3 py-2.5 text-slate-400 text-xs max-w-[120px] truncate">{m.notes ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          }
          <div className="flex gap-3 mt-5">
            <button onClick={() => exportMovementsExcel(itemMovements)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:border-green-400 hover:text-green-700 transition-all">
              <Download size={15} /> Exportar Excel
            </button>
            <button onClick={() => setModal(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:border-slate-300 transition-all">Cerrar</button>
          </div>
        </Modal>
      )}

      {/* ── Modal Eliminar ── */}
      {modal === "delete" && selected && (
        <Modal title="Eliminar Registro" onClose={() => setModal(null)} width="max-w-md">
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-red-50"><AlertTriangle size={32} className="text-red-500" /></div>
            <div>
              <h3 className="text-slate-800 font-bold text-lg mb-2">¿Confirmar eliminación?</h3>
              <p className="text-slate-500 text-sm">Se eliminará permanentemente <span className="font-bold text-slate-700">"{selected.product}"</span> ({selected.id}).</p>
            </div>
            <div className="flex gap-3 w-full">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
              <button onClick={handleDelete} disabled={saving}
                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />} Eliminar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Sub-componentes ───────────────────────────────────────────────────────

function KpiCard({ val, label, sub, color, bg, alert }: { val: string|number; label: string; sub: string; color: string; bg: string; alert?: boolean }) {
  return (
    <div className={`bg-white rounded-2xl p-4 border shadow-sm ${alert && Number(val) > 0 ? "border-red-100" : "border-slate-100"}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: bg }}>
          <span className="font-extrabold text-sm" style={{ color }}>{val}</span>
        </div>
        {alert && Number(val) > 0 && <span className="w-2 h-2 rounded-full bg-red-500 mt-1" />}
      </div>
      <div className="text-slate-800 font-bold text-sm">{label}</div>
      <div className="text-slate-400 text-xs">{sub}</div>
    </div>
  );
}

function ActionBtn({ icon, title, color, onClick }: { icon: React.ReactNode; title: string; color: "blue"|"green"|"red"|"purple"; onClick: () => void }) {
  const colors = { blue: "hover:text-blue-600 hover:bg-blue-50", green: "hover:text-green-600 hover:bg-green-50", red: "hover:text-red-600 hover:bg-red-50", purple: "hover:text-purple-600 hover:bg-purple-50" };
  return (
    <button onClick={onClick} title={title} className={`w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 transition-all ${colors[color]}`}>{icon}</button>
  );
}

function SelF({ label, value, opts, labels, onChange }: { label: string; value: string; opts: string[]; labels?: string[]; onChange: (v: string) => void }) {
  return (
    <div className="relative min-w-[140px]">
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 bg-white cursor-pointer">
        {opts.map((o, i) => <option key={o} value={o}>{labels ? labels[i] : o}</option>)}
      </select>
      <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
    </div>
  );
}

function FF({ label, value, onChange, type = "text", span }: { label: string; value: string; onChange: (v: string) => void; type?: string; span?: number }) {
  return (
    <div className={span === 2 ? "col-span-2" : ""}>
      <label className="text-slate-600 text-sm font-semibold block mb-1.5">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
    </div>
  );
}

function Modal({ title, onClose, children, width = "max-w-2xl" }: { title: string; onClose: () => void; children: React.ReactNode; width?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${width} max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-slate-800 font-extrabold text-lg">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
