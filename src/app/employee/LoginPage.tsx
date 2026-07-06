import { useState } from "react";
import { motion } from "motion/react";
import { Lock, Eye, EyeOff, ArrowRight, Shield, AlertCircle } from "lucide-react";
import { AppPage } from "../lib/types";
import { api, UserInfo } from "../lib/api";

interface Props {
  navigate: (p: AppPage) => void;
  onLogin: (user: UserInfo) => void;
}

export default function LoginPage({ navigate, onLogin }: Props) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Por favor completa todos los campos."); return; }

    setLoading(true);
    try {
      const { user } = await api.auth.login(email.trim().toLowerCase(), password);
      onLogin(user);
    } catch (err: any) {
      setError(err.message ?? "Credenciales incorrectas. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Panel izquierdo */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden" style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 50%, #1B3584 100%)" }}>
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}>
              <span className="text-white font-extrabold">P</span>
            </div>
            <span className="font-extrabold text-xl text-white">PLAST<span className="text-blue-400">EX</span></span>
          </div>

          <div className="flex flex-col gap-8">
            <div>
              <span className="text-green-400 text-xs font-bold uppercase tracking-widest block mb-4">Portal Empleados</span>
              <h2 className="text-4xl font-extrabold text-white leading-tight mb-5">
                Sistema de Gestión<br />
                <span style={{ backgroundImage: "linear-gradient(90deg, #60A5FA 0%, #34D399 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  Industrial PLASTEX
                </span>
              </h2>
              <p className="text-white/60 text-lg leading-relaxed max-w-md">
                Accede a inventarios, reportes y herramientas de gestión diseñadas para el equipo interno.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { val: "4", label: "Módulos activos" },
                { val: "24/7", label: "Disponibilidad" },
                { val: "JWT", label: "Sesión segura" },
                { val: "Real-time", label: "Datos en vivo" },
              ].map(item => (
                <div key={item.val} className="bg-white/10 border border-white/15 rounded-xl p-4">
                  <div className="text-white font-extrabold text-2xl">{item.val}</div>
                  <div className="text-white/55 text-xs font-medium">{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Shield size={16} className="text-green-400" />
            <span className="text-white/40 text-xs">Acceso restringido · Autenticación bcrypt + JWT</span>
          </div>
        </div>
      </div>

      {/* Panel derecho — formulario */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12" style={{ backgroundColor: "#F5F7FB" }}>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md">
          {/* Logo mobile */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}>
              <span className="text-white font-extrabold text-sm">P</span>
            </div>
            <span className="font-extrabold text-xl text-slate-800">PLAST<span style={{ color: "#2563EB" }}>EX</span></span>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
            <div className="mb-7">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: "linear-gradient(135deg, #EEF3FF, #DBEAFE)" }}>
                <Lock size={22} style={{ color: "#1B3584" }} />
              </div>
              <h1 className="text-slate-800 font-extrabold text-2xl mb-1">Acceso al Portal</h1>
              <p className="text-slate-500 text-sm">Ingresa tus credenciales corporativas.</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">Correo corporativo</label>
                <input
                  type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="nombre@plastex.com.ec"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
                />
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">Contraseña</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-100 rounded-xl">
                  <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
                  <span className="text-red-600 text-sm">{error}</span>
                </div>
              )}

              <button
                type="submit" disabled={loading}
                className="w-full py-3.5 rounded-xl text-white font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}
              >
                {loading
                  ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><ArrowRight size={18} /> Ingresar al Portal</>
                }
              </button>
            </form>

            {/* Credenciales de demo */}
            <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl">
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">Usuarios de demostración</p>
              <div className="flex flex-col gap-1.5">
                {[
                  ["admin@plastex.com.ec",    "admin1234",   "Admin"],
                  ["cmendoza@plastex.com.ec", "Carlos2024!", "Inventarios"],
                  ["agutierrez@plastex.com.ec","Ana2024!",   "Reportes"],
                ].map(([email, pass, role]) => (
                  <button
                    key={email}
                    type="button"
                    onClick={() => { setEmail(email); setPassword(pass); }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all text-left group"
                  >
                    <span className="text-slate-700 text-xs font-mono">{email}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{role}</span>
                  </button>
                ))}
              </div>
              <p className="text-slate-400 text-[11px] mt-2">Haz clic en un usuario para autocompletar</p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <button onClick={() => navigate("home")} className="text-slate-500 text-sm hover:text-slate-700 transition-colors">
              ← Volver al sitio público
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
