import { useState, useEffect } from "react";
import {
  LayoutDashboard, Package, RefreshCw, BarChart3,
  LogOut, Bell, ChevronRight, Menu, X, User, Settings, ChevronDown, ShieldCheck,
} from "lucide-react";
import { AppPage } from "../lib/types";
import { UserInfo, api } from "../lib/api";
import NotificationsPanel from "./NotificationsPanel";
import ProfileModal from "./ProfileModal";

interface Props {
  children: React.ReactNode;
  page: AppPage;
  navigate: (p: AppPage) => void;
  onLogout: () => void;
  user: UserInfo;
}

export default function EmployeeLayout({ children, page, navigate, onLogout, user: initialUser }: Props) {
  const [user,          setUser]          = useState<UserInfo>(initialUser);
  const [sidebarOpen,   setSidebarOpen]   = useState(false);
  const [userMenuOpen,  setUserMenuOpen]  = useState(false);
  const [notifOpen,     setNotifOpen]     = useState(false);
  const [profileOpen,   setProfileOpen]   = useState(false);
  const [configOpen,    setConfigOpen]    = useState(false);
  const [alertBadge,    setAlertBadge]    = useState(0);
  const [unreadNotifs,  setUnreadNotifs]  = useState(0);

  useEffect(() => {
    api.inventory.getAll()
      .then(items => setAlertBadge(items.filter(i => i.status === "critical" || i.status === "low").length))
      .catch(() => {});
    api.notifications.getAll()
      .then(n => setUnreadNotifs(n.filter(x => !x.read).length))
      .catch(() => {});
  }, []);

  const NAV_ITEMS: { icon: React.ElementType; label: string; page: AppPage; badge?: number }[] = [
    { icon: LayoutDashboard, label: "Dashboard",                  page: "employee-dashboard" },
    { icon: Package,         label: "Gestión de Inventarios",     page: "employee-inventory", badge: alertBadge },
    { icon: RefreshCw,       label: "Reconstrucción Inteligente", page: "employee-reconstruction" },
    { icon: BarChart3,       label: "Reportes",                   page: "employee-reports" },
    ...(user.role === "admin" ? [{ icon: ShieldCheck, label: "Seguridad", page: "employee-security" as AppPage }] : []),
  ];

  const pageLabel = NAV_ITEMS.find(n => n.page === page)?.label ?? "Portal";

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10">
        <button onClick={() => navigate("home")} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #2563EB, #1B3584)" }}>
            <span className="text-white font-extrabold text-xs">P</span>
          </div>
          <div>
            <div className="text-white font-extrabold text-base leading-none">PLAST<span className="text-blue-400">EX</span></div>
            <div className="text-white/40 text-[10px] font-medium mt-0.5">Portal Empleados</div>
          </div>
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="text-white/30 text-[10px] font-bold uppercase tracking-widest px-3 mb-3">Módulos</div>
        {NAV_ITEMS.map(item => {
          const active = page === item.page;
          return (
            <button key={item.page} onClick={() => { navigate(item.page); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1 transition-all duration-200 text-left ${active ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30" : "text-white/65 hover:text-white hover:bg-white/10"}`}>
              <item.icon size={18} className="flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.badge && item.badge > 0 && !active && (
                <span className="px-1.5 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full">{item.badge}</span>
              )}
              {active && <ChevronRight size={14} className="opacity-60" />}
            </button>
          );
        })}

        <div className="text-white/30 text-[10px] font-bold uppercase tracking-widest px-3 mb-3 mt-6">Cuenta</div>
        <button onClick={() => setProfileOpen(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1 text-white/65 hover:text-white hover:bg-white/10 transition-all">
          <User size={18} /><span>Mi Perfil</span>
        </button>
        <button onClick={() => setConfigOpen(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-1 text-white/65 hover:text-white hover:bg-white/10 transition-all">
          <Settings size={18} /><span>Configuración</span>
        </button>
      </nav>

      <div className="px-3 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 p-3 rounded-xl">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 overflow-hidden">
            {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user.initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white font-semibold text-sm truncate">{user.name}</div>
            <div className="text-white/40 text-xs truncate capitalize">{user.role}</div>
          </div>
          <button onClick={onLogout} className="text-white/40 hover:text-red-400 transition-colors" title="Cerrar sesión">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F5F7FB] overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ── Modales ── */}
      {notifOpen && <NotificationsPanel onClose={() => setNotifOpen(false)} onReadAll={() => setUnreadNotifs(0)} />}
      {profileOpen && <ProfileModal user={user} onClose={() => setProfileOpen(false)} onUpdate={u => setUser(u)} />}

      {configOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.5)" }} onClick={() => setConfigOpen(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-slate-800 font-extrabold text-lg">Configuración</h2>
              <button onClick={() => setConfigOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              {([
                ["Notificaciones de alerta", "Avisos cuando el stock esté crítico", true],
                ["Resumen diario por email",  "Reporte automático cada mañana",      false],
                ["Modo compacto",             "Reducir espaciado en tablas",          false],
              ] as [string, string, boolean][]).map(([label, desc, checked]) => (
                <div key={label} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div>
                    <div className="text-slate-700 font-semibold text-sm">{label}</div>
                    <div className="text-slate-400 text-xs mt-0.5">{desc}</div>
                  </div>
                  <div className={`w-10 h-6 rounded-full flex items-center px-1 cursor-pointer transition-colors ${checked ? "bg-blue-600" : "bg-slate-200"}`}>
                    <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : "translate-x-0"}`} />
                  </div>
                </div>
              ))}
              <p className="text-slate-400 text-xs text-center">Los cambios se guardarán próximamente.</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Sidebar desktop ── */}
      <aside className="hidden lg:flex w-64 flex-col flex-shrink-0" style={{ backgroundColor: "#0D1B40" }}>
        <SidebarContent />
      </aside>

      {/* ── Sidebar mobile ── */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="w-64 flex flex-col" style={{ backgroundColor: "#0D1B40" }}>
            <div className="flex justify-end p-4">
              <button onClick={() => setSidebarOpen(false)} className="text-white/50 hover:text-white"><X size={20} /></button>
            </div>
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* ── Contenido principal ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500 hover:text-slate-700"><Menu size={22} /></button>
            <div>
              <div className="text-slate-800 font-bold text-base">{pageLabel}</div>
              <div className="text-slate-400 text-xs">PLASTEX S.A. · Sistema de Gestión Industrial</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Campana de notificaciones */}
            <button onClick={() => setNotifOpen(true)}
              className="relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
              <Bell size={18} />
              {unreadNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadNotifs > 9 ? "9+" : unreadNotifs}
                </span>
              )}
            </button>

            {/* Menú de usuario */}
            <div className="relative">
              <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-xs overflow-hidden">
                  {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user.initials}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-slate-700 font-semibold text-sm leading-none">{user.name}</div>
                  <div className="text-slate-400 text-xs capitalize">{user.role}</div>
                </div>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-1 w-52 bg-white rounded-xl border border-slate-100 shadow-xl py-1 z-20">
                  <div className="px-4 py-2.5 border-b border-slate-50">
                    <div className="text-slate-800 font-semibold text-sm">{user.name}</div>
                    <div className="text-slate-400 text-xs">{user.email}</div>
                  </div>
                  <button onClick={() => { setProfileOpen(true); setUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-slate-700 text-sm hover:bg-slate-50 flex items-center gap-2">
                    <User size={15} /> Mi Perfil
                  </button>
                  <button onClick={() => { setConfigOpen(true); setUserMenuOpen(false); }}
                    className="w-full px-4 py-2.5 text-left text-slate-700 text-sm hover:bg-slate-50 flex items-center gap-2">
                    <Settings size={15} /> Configuración
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button onClick={onLogout}
                    className="w-full px-4 py-2.5 text-left text-red-600 text-sm hover:bg-red-50 flex items-center gap-2">
                    <LogOut size={15} /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
