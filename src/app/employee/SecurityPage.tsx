import { useState, useEffect } from "react";
import {
  ShieldCheck, Plus, Edit2, UserCheck, UserX, Download,
  X, CheckCircle, AlertTriangle, Loader2, Eye, EyeOff,
  Search, ChevronDown, RefreshCw, Copy,
} from "lucide-react";
import { api, AdminUser, UserInfo, AuditEntry } from "../lib/api";
import * as XLSX from "xlsx";
import { AppPage } from "../lib/types";

interface Props { navigate: (p: AppPage) => void; user: UserInfo }

type Modal = null | "create" | "edit" | "resetConfirm" | "resetDone" | "assignForm" | "assignConfirm" | "assignDone";

const ROLES = ["admin", "inventario", "reportes"];
const ROLE_LABELS: Record<string, string> = { admin: "Administrador", inventario: "Inventario", reportes: "Reportes" };
const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  admin:      { bg: "#FEF2F2", text: "#DC2626" },
  inventario: { bg: "#EEF3FF", text: "#2563EB" },
  reportes:   { bg: "#F0FDF4", text: "#16A34A" },
};

function genTempPassword() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function SecurityPage({ user }: Props) {
  const [tab,     setTab]     = useState<'usuarios'|'auditoria'>('usuarios');
  const [users,   setUsers]   = useState<AdminUser[]>([]);
  const [audit,   setAudit]   = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [modal,   setModal]   = useState<Modal>(null);
  const [saving,  setSaving]  = useState(false);
  const [selected, setSelected] = useState<AdminUser | null>(null);

  // Formulario crear
  const [newName,  setNewName]  = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPass,  setNewPass]  = useState("");
  const [newRole,  setNewRole]  = useState("inventario");
  const [showNewP, setShowNewP] = useState(false);

  // Formulario editar
  const [editName,   setEditName]   = useState("");
  const [editEmail,  setEditEmail]  = useState("");
  const [editRole,   setEditRole]   = useState("inventario");
  const [editActive, setEditActive] = useState(true);

  // Seguridad
  const [tempPass,    setTempPass]    = useState("");
  const [copied,      setCopied]      = useState(false);
  const [assignPass,  setAssignPass]  = useState("");
  const [assignConf,  setAssignConf]  = useState("");
  const [showAP,      setShowAP]      = useState(false);
  const [showAC,      setShowAC]      = useState(false);
  const [passErr,     setPassErr]     = useState("");

  useEffect(() => {
    Promise.all([api.users.getAll(), api.audit.getAll()])
      .then(([u, a]) => { setUsers(u); setAudit(a); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const refresh = () => Promise.all([api.users.getAll(), api.audit.getAll()]).then(([u,a]) => { setUsers(u); setAudit(a); }).catch(() => {});

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  // ── Crear usuario ────────────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!newName || !newEmail || !newPass) { alert("Completa todos los campos."); return; }
    if (newPass.length < 6) { alert("La contraseña debe tener al menos 6 caracteres."); return; }
    setSaving(true);
    try {
      await api.users.create({ email: newEmail, password: newPass, name: newName, role: newRole });
      await refresh();
      setModal(null);
      setNewName(""); setNewEmail(""); setNewPass(""); setNewRole("inventario");
    } catch (e: any) { alert(e.message ?? "Error al crear usuario."); }
    finally { setSaving(false); }
  };

  // ── Editar usuario ───────────────────────────────────────────────────────
  const openEdit = (u: AdminUser) => {
    setSelected(u);
    setEditName(u.name); setEditEmail(u.email);
    setEditRole(u.role); setEditActive(u.active);
    setModal("edit");
  };

  const handleEdit = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.users.update({
        targetEmail: selected.email,
        name: editName,
        newEmail: editEmail !== selected.email ? editEmail : undefined,
        role: editRole,
        active: editActive,
      });
      await refresh();
      setModal(null);
    } catch (e: any) { alert(e.message ?? "Error al actualizar."); }
    finally { setSaving(false); }
  };

  // ── Toggle activo ────────────────────────────────────────────────────────
  const toggleActive = async (u: AdminUser) => {
    try {
      await api.users.update({ targetEmail: u.email, active: !u.active });
      await refresh();
    } catch { alert("Error al cambiar estado."); }
  };

  // ── Restablecer contraseña ───────────────────────────────────────────────
  const openReset = (u: AdminUser) => { setSelected(u); setModal("resetConfirm"); };
  const handleResetConfirm = () => {
    setTempPass(genTempPassword());
    setCopied(false);
    setModal("resetDone");
  };
  const copyTemp = () => {
    navigator.clipboard.writeText(tempPass).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  // ── Asignar contraseña ───────────────────────────────────────────────────
  const openAssign = (u: AdminUser) => { setSelected(u); setAssignPass(""); setAssignConf(""); setPassErr(""); setModal("assignForm"); };
  const handleAssignCheck = () => {
    if (assignPass.length < 6) { setPassErr("Mínimo 6 caracteres."); return; }
    if (assignPass !== assignConf) { setPassErr("Las contraseñas no coinciden."); return; }
    setPassErr(""); setModal("assignConfirm");
  };
  const handleAssignDone = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await api.users.update({ targetEmail: selected.email, password: assignPass });
      await refresh();
      setModal("assignDone");
    } catch (e: any) { alert(e.message ?? "Error al actualizar contraseña."); }
    finally { setSaving(false); }
  };

  // ── Exportar Excel ───────────────────────────────────────────────────────
  const exportExcel = () => {
    const wb = XLSX.utils.book_new();
    const date = new Date().toLocaleDateString("es-EC");
    const headers = ["Nombre", "Correo electrónico", "Rol", "Estado", "Iniciales"];
    const rows = users.map(u => [u.name, u.email, ROLE_LABELS[u.role] ?? u.role, u.active ? "Activo" : "Inactivo", u.initials]);

    const ws = XLSX.utils.aoa_to_sheet([
      [`PLASTEX S.A. — Lista de Usuarios | ${date}`],
      [],
      headers,
      ...rows,
    ]);

    // Estilos básicos
    const BLUE = { fgColor: { rgb: "1B3584" } };
    ws["A1"].s = { font: { bold: true, sz: 13, color: { rgb: "1B3584" } } };
    ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];
    headers.forEach((_, i) => {
      const ref = XLSX.utils.encode_cell({ r: 2, c: i });
      if (ws[ref]) ws[ref].s = { fill: BLUE, font: { bold: true, color: { rgb: "FFFFFF" }, sz: 11 }, alignment: { horizontal: "center" } };
    });
    ws["!cols"] = [{ wch: 28 }, { wch: 30 }, { wch: 16 }, { wch: 10 }, { wch: 10 }];
    ws["!rows"] = [{ hpt: 28 }, { hpt: 6 }, { hpt: 20 }, ...rows.map(() => ({ hpt: 16 }))];

    XLSX.utils.book_append_sheet(wb, ws, "Usuarios");
    XLSX.writeFile(wb, `Usuarios_PLASTEX_${date.replace(/\//g, "-")}.xlsx`);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 size={32} className="text-blue-500 animate-spin" />
    </div>
  );

  return (
    <div className="flex flex-col gap-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <ShieldCheck size={22} style={{ color: "#1B3584" }} />
            <h1 className="text-slate-800 font-extrabold text-xl">Seguridad del Sistema</h1>
          </div>
          <p className="text-slate-500 text-sm">{users.length} usuarios registrados · Solo visible para Administradores</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportExcel}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:border-green-400 hover:text-green-700 transition-all">
            <Download size={15} /> Excel
          </button>
          <button onClick={() => setModal("create")}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-sm font-semibold hover:scale-105 hover:shadow-lg transition-all"
            style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>
            <Plus size={15} /> Nuevo Usuario
          </button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-2xl overflow-hidden shadow-sm">
        {([['usuarios','Usuarios'], ['auditoria','Historial de Auditoría']] as const).map(([t, label]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-3.5 text-sm font-semibold border-b-2 transition-all ${tab === t ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* ── KPIs ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total usuarios",   val: users.length },
          { label: "Administradores",  val: users.filter(u => u.role === "admin").length },
          { label: "Activos",          val: users.filter(u => u.active).length },
          { label: "Inactivos",        val: users.filter(u => !u.active).length },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
            <div className="text-2xl font-extrabold text-slate-800 mb-0.5">{k.val}</div>
            <div className="text-slate-500 text-sm">{k.label}</div>
          </div>
        ))}
      </div>

      {tab === 'usuarios' && (<>

      {/* ── Buscador ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo o rol..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
        </div>
      </div>

      {/* ── Tabla de usuarios ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: "#F8FAFF" }}>
                {["Usuario", "Correo electrónico", "Rol", "Estado", "Contraseña", "Acciones"].map(h => (
                  <th key={h} className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={6} className="px-5 py-16 text-center text-slate-400 text-sm">No se encontraron usuarios</td></tr>
                : filtered.map((u, i) => {
                  const roleColor = ROLE_COLORS[u.role] ?? { bg: "#F1F5F9", text: "#475569" };
                  return (
                    <tr key={u.id} className={`border-t border-slate-50 hover:bg-blue-50/20 transition-colors ${i % 2 === 1 ? "bg-slate-50/20" : ""}`}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 overflow-hidden">
                            {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" alt="" /> : u.initials}
                          </div>
                          <div>
                            <div className="text-slate-800 font-semibold text-sm">{u.name}</div>
                            <div className="text-slate-400 text-xs">{u.initials}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 text-sm">{u.email}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold" style={{ backgroundColor: roleColor.bg, color: roleColor.text }}>
                          {ROLE_LABELS[u.role] ?? u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <button onClick={() => toggleActive(u)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${u.active ? "bg-green-50 text-green-700 hover:bg-green-100" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}>
                          {u.active ? <UserCheck size={12} /> : <UserX size={12} />}
                          {u.active ? "Activo" : "Inactivo"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openReset(u)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-200 text-amber-700 text-xs font-semibold hover:bg-amber-50 transition-all">
                            <RefreshCw size={11} /> Temporal
                          </button>
                          <button onClick={() => openAssign(u)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 text-blue-700 text-xs font-semibold hover:bg-blue-50 transition-all">
                            <ShieldCheck size={11} /> Asignar
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <button onClick={() => openEdit(u)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
                          <Edit2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
      </div>

      </>)}

      {/* ── Tab Auditoría ── */}
      {tab === 'auditoria' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-slate-800 font-bold text-base">Historial de Auditoría</h2>
              <p className="text-slate-500 text-xs mt-0.5">Acciones de seguridad realizadas por administradores · PostgreSQL</p>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold">{audit.length} registros</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: "#F8FAFF" }}>
                  {["Fecha","Administrador","Acción","Usuario afectado","Detalle","IP"].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {audit.length === 0
                  ? <tr><td colSpan={6} className="px-5 py-16 text-center text-slate-400 text-sm">Sin registros de auditoría aún</td></tr>
                  : audit.map((a, i) => (
                    <tr key={a.id} className={`border-t border-slate-50 hover:bg-slate-50/60 ${i%2===1?"bg-slate-50/20":""}`}>
                      <td className="px-5 py-3 text-slate-500 text-xs whitespace-nowrap">{new Date(a.createdAt).toLocaleString("es-EC")}</td>
                      <td className="px-5 py-3">
                        <div className="text-slate-800 font-semibold text-sm">{a.adminName}</div>
                        <div className="text-slate-400 text-xs">{a.adminEmail}</div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          a.action.includes("CREAR") ? "bg-green-50 text-green-700" :
                          a.action.includes("DESACT") ? "bg-red-50 text-red-600" :
                          a.action.includes("CONTRASEÑA") ? "bg-amber-50 text-amber-700" :
                          "bg-blue-50 text-blue-700"
                        }`}>{a.action}</span>
                      </td>
                      <td className="px-5 py-3 text-slate-600 text-sm">{a.targetUser}</td>
                      <td className="px-5 py-3 text-slate-500 text-xs max-w-[200px] truncate">{a.detail || "—"}</td>
                      <td className="px-5 py-3 text-slate-400 text-xs font-mono">{a.ip || "—"}</td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════ MODALES ══════════════ */}

      {/* ── Crear usuario ── */}
      {modal === "create" && (
        <Overlay onClose={() => setModal(null)}>
          <Box title="Nuevo Usuario" onClose={() => setModal(null)}>
            <div className="flex flex-col gap-4">
              <FLD label="Nombre completo *" value={newName} onChange={setNewName} />
              <FLD label="Correo electrónico *" value={newEmail} onChange={setNewEmail} type="email" />
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">Contraseña inicial *</label>
                <div className="relative">
                  <input type={showNewP ? "text" : "password"} value={newPass} onChange={e => setNewPass(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
                  <button type="button" onClick={() => setShowNewP(!showNewP)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showNewP ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">Rol</label>
                <div className="relative">
                  <select value={newRole} onChange={e => setNewRole(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 bg-white cursor-pointer">
                    {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
              <button onClick={handleCreate} disabled={saving}
                className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all"
                style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Crear Usuario
              </button>
            </div>
          </Box>
        </Overlay>
      )}

      {/* ── Editar usuario ── */}
      {modal === "edit" && selected && (
        <Overlay onClose={() => setModal(null)}>
          <Box title={`Editar — ${selected.name}`} onClose={() => setModal(null)}>
            <div className="flex flex-col gap-4">
              <FLD label="Nombre completo" value={editName} onChange={setEditName} />
              <FLD label="Correo electrónico" value={editEmail} onChange={setEditEmail} type="email" />
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">Rol</label>
                <div className="relative">
                  <select value={editRole} onChange={e => setEditRole(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 bg-white">
                    {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div>
                  <div className="text-slate-700 font-semibold text-sm">Estado de la cuenta</div>
                  <div className="text-slate-400 text-xs mt-0.5">{editActive ? "El usuario puede iniciar sesión" : "El usuario no puede iniciar sesión"}</div>
                </div>
                <button onClick={() => setEditActive(!editActive)}
                  className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors ${editActive ? "bg-blue-600" : "bg-slate-200"}`}>
                  <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${editActive ? "translate-x-6" : "translate-x-0"}`} />
                </button>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
              <button onClick={handleEdit} disabled={saving}
                className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all"
                style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
                {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />} Guardar Cambios
              </button>
            </div>
          </Box>
        </Overlay>
      )}

      {/* ── Reset: confirmar ── */}
      {modal === "resetConfirm" && selected && (
        <Overlay onClose={() => setModal(null)}>
          <Box title="Restablecer contraseña" onClose={() => setModal(null)} width="max-w-md">
            <div className="flex flex-col items-center text-center gap-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center"><AlertTriangle size={28} className="text-amber-500" /></div>
              <div>
                <h3 className="text-slate-800 font-extrabold text-lg mb-2">¿Restablecer contraseña?</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Se generará una <span className="font-bold text-slate-700">contraseña temporal</span> para <span className="font-bold text-slate-700">{selected.name}</span>. El usuario deberá cambiarla en su próximo inicio de sesión.</p>
              </div>
              <div className="flex gap-3 w-full">
                <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
                <button onClick={handleResetConfirm} className="flex-1 py-3 rounded-xl text-white font-semibold text-sm hover:shadow-lg transition-all" style={{ background: "linear-gradient(135deg,#D97706,#B45309)" }}>
                  Generar contraseña
                </button>
              </div>
            </div>
          </Box>
        </Overlay>
      )}

      {/* ── Reset: mostrar temporal ── */}
      {modal === "resetDone" && selected && (
        <Overlay onClose={() => setModal(null)}>
          <Box title="Contraseña temporal generada" onClose={() => setModal(null)} width="max-w-md">
            <div className="flex flex-col items-center gap-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center"><CheckCircle size={28} className="text-green-500" /></div>
              <p className="text-slate-500 text-sm text-center">Comparte esta contraseña con <span className="font-bold text-slate-700">{selected.name}</span> de forma segura.</p>
              <div className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                <code className="flex-1 text-slate-800 font-mono text-base font-bold tracking-wider">{tempPass}</code>
                <button onClick={copyTemp} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${copied ? "bg-green-100 text-green-700" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-300"}`}>
                  {copied ? <><CheckCircle size={13} /> Copiada</> : <><Copy size={13} /> Copiar</>}
                </button>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl w-full">
                <p className="text-amber-700 text-xs"><span className="font-bold">Importante:</span> esta contraseña solo se muestra una vez. La contraseña NO se guarda en el historial.</p>
              </div>
              <button onClick={() => setModal(null)} className="w-full py-3 rounded-xl text-white font-semibold hover:shadow-lg transition-all" style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>Listo</button>
            </div>
          </Box>
        </Overlay>
      )}

      {/* ── Asignar: formulario ── */}
      {modal === "assignForm" && selected && (
        <Overlay onClose={() => setModal(null)}>
          <Box title={`Nueva contraseña — ${selected.name}`} onClose={() => setModal(null)} width="max-w-md">
            <div className="flex flex-col gap-4">
              <PassField label="Nueva contraseña *" value={assignPass} onChange={setAssignPass} show={showAP} onToggle={() => setShowAP(!showAP)} placeholder="Mínimo 6 caracteres" />
              <PassField label="Confirmar contraseña *" value={assignConf} onChange={setAssignConf} show={showAC} onToggle={() => setShowAC(!showAC)} placeholder="Repite la contraseña" />
              {passErr && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl">
                  <AlertTriangle size={14} className="text-red-500 flex-shrink-0" />
                  <span className="text-red-600 text-sm">{passErr}</span>
                </div>
              )}
              {assignPass.length >= 6 && assignPass === assignConf && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-100 rounded-xl">
                  <CheckCircle size={14} className="text-green-600" />
                  <span className="text-green-700 text-sm font-medium">Las contraseñas coinciden</span>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
              <button onClick={handleAssignCheck} className="flex-1 py-3 rounded-xl text-white font-semibold text-sm hover:shadow-lg transition-all" style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
                Continuar
              </button>
            </div>
          </Box>
        </Overlay>
      )}

      {/* ── Asignar: confirmar ── */}
      {modal === "assignConfirm" && selected && (
        <Overlay onClose={() => setModal("assignForm")}>
          <Box title="Confirmar cambio de contraseña" onClose={() => setModal("assignForm")} width="max-w-md">
            <div className="flex flex-col items-center text-center gap-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center"><ShieldCheck size={28} className="text-blue-600" /></div>
              <p className="text-slate-500 text-sm leading-relaxed">Se asignará la nueva contraseña a <span className="font-bold text-slate-700">{selected.name}</span>. Esta acción quedará registrada en el sistema.</p>
              <div className="flex gap-3 w-full">
                <button onClick={() => setModal("assignForm")} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Volver</button>
                <button onClick={handleAssignDone} disabled={saving} className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all" style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />} Confirmar
                </button>
              </div>
            </div>
          </Box>
        </Overlay>
      )}

      {/* ── Asignar: éxito ── */}
      {modal === "assignDone" && selected && (
        <Overlay onClose={() => setModal(null)}>
          <Box title="" onClose={() => setModal(null)} width="max-w-md">
            <div className="flex flex-col items-center text-center gap-4 py-4">
              <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center"><CheckCircle size={36} className="text-green-500" /></div>
              <div>
                <h3 className="text-slate-800 font-extrabold text-xl mb-2">¡Contraseña actualizada!</h3>
                <p className="text-slate-500 text-sm">La contraseña de <span className="font-bold text-slate-700">{selected.name}</span> fue actualizada. La acción quedó registrada. La contraseña no se almacena en el historial.</p>
              </div>
              <button onClick={() => setModal(null)} className="px-8 py-3 rounded-xl text-white font-semibold hover:shadow-lg transition-all" style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>Listo</button>
            </div>
          </Box>
        </Overlay>
      )}
    </div>
  );
}

// ── Sub-componentes ──────────────────────────────────────────────────────────

function FLD({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="text-slate-600 text-sm font-semibold block mb-1.5">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
    </div>
  );
}

function PassField({ label, value, onChange, show, onToggle, placeholder }: { label: string; value: string; onChange: (v: string) => void; show: boolean; onToggle: () => void; placeholder?: string }) {
  return (
    <div>
      <label className="text-slate-600 text-sm font-semibold block mb-1.5">{label}</label>
      <div className="relative">
        <input type={show ? "text" : "password"} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          className="w-full px-4 py-2.5 pr-10 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
        <button type="button" onClick={onToggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function Box({ title, onClose, children, width = "max-w-lg" }: { title: string; onClose: () => void; children: React.ReactNode; width?: string }) {
  return (
    <div className={`bg-white rounded-2xl shadow-2xl w-full ${width} max-h-[90vh] overflow-y-auto`}>
      {title && (
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-slate-800 font-extrabold text-lg">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-all"><X size={18} /></button>
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}
