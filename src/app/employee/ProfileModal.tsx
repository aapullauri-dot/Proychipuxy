import { useState, useRef } from "react";
import {
  X, Camera, Eye, EyeOff, CheckCircle, Mail,
  RefreshCw, ArrowLeft, Shield, Key, Copy, Lock, AlertTriangle, ShieldCheck,
} from "lucide-react";
import { UserInfo, api, session } from "../lib/api";

interface Props {
  user: UserInfo;
  onClose: () => void;
  onUpdate: (u: UserInfo) => void;
}

type MainTab  = "perfil" | "seguridad";
type Step     = "edit" | "verify" | "done";
type SecModal = null | "resetConfirm" | "resetDone" | "assignForm" | "assignConfirm" | "assignDone";

// ── Generador de contraseña temporal (UI only) ─────────────────────────────
function genTempPassword() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$";
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function ProfileModal({ user, onClose, onUpdate }: Props) {
  const isAdmin = user.role === "admin";

  // ── Estado general ────────────────────────────────────────────────────────
  const [tab,      setTab]      = useState<MainTab>("perfil");

  // ── Estado perfil ─────────────────────────────────────────────────────────
  const [step,     setStep]     = useState<Step>("edit");
  const [name,     setName]     = useState(user.name);
  const [email,    setEmail]    = useState(user.email);
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [avatar,   setAvatar]   = useState(user.avatar ?? "");
  const [code,     setCode]     = useState("");
  const [countdown,setCountdown]= useState(60);
  const [saving,   setSaving]   = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Estado seguridad ──────────────────────────────────────────────────────
  const [secModal,    setSecModal]    = useState<SecModal>(null);
  const [tempPass,    setTempPass]    = useState("");
  const [copied,      setCopied]      = useState(false);
  const [newPass,     setNewPass]     = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showNew,     setShowNew]     = useState(false);
  const [showConf,    setShowConf]    = useState(false);
  const [passError,   setPassError]   = useState("");

  const initials = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  const sensitiveChanged = email !== user.email || password.length > 0;

  const startCountdown = () => {
    setCountdown(60);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown(c => { if (c <= 1) { clearInterval(timerRef.current!); return 0; } return c - 1; });
    }, 1000);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setAvatar(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    // Admin puede cambiar correo y contraseña sin verificación por código
    if (sensitiveChanged && !isAdmin) { setStep("verify"); startCountdown(); return; }
    await commitUpdate();
  };

  const commitUpdate = async () => {
    setSaving(true);
    try {
      const updated = await api.users.updateProfile({ name, initials, avatar });
      const newUser: UserInfo = { ...user, name: updated.name, initials: updated.initials, avatar };
      session.setUser(newUser);
      onUpdate(newUser);
      setStep("done");
    } catch { alert("Error al guardar."); }
    finally { setSaving(false); }
  };

  const handleVerify = async () => {
    if (code.length !== 6) { alert("El código debe tener 6 dígitos."); return; }
    await commitUpdate();
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setTimeout(() => startCountdown(), 800);
  };

  // ── Seguridad: restablecer ────────────────────────────────────────────────
  const handleResetConfirm = () => {
    const tp = genTempPassword();
    setTempPass(tp);
    setCopied(false);
    setSecModal("resetDone");
    // Auditoría (UI only)
    console.log(`[AUDITORÍA] ${new Date().toISOString()} · ${user.name} (admin) restableció contraseña de ${user.email}`);
  };

  const copyTempPass = () => {
    navigator.clipboard.writeText(tempPass).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  };

  // ── Seguridad: asignar nueva ──────────────────────────────────────────────
  const handleAssignConfirm = () => {
    if (!newPass || newPass.length < 8) { setPassError("Mínimo 8 caracteres."); return; }
    if (newPass !== confirmPass)        { setPassError("Las contraseñas no coinciden."); return; }
    setPassError("");
    setSecModal("assignConfirm");
  };

  const handleAssignDone = () => {
    console.log(`[AUDITORÍA] ${new Date().toISOString()} · ${user.name} (admin) asignó nueva contraseña a ${user.email}`);
    setNewPass(""); setConfirmPass("");
    setSecModal("assignDone");
  };

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // RENDER
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // Paso verificación
  if (step === "verify") return (
    <Overlay onClose={onClose}>
      <Box onClose={onClose}>
        <div className="flex flex-col items-center text-center gap-5">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#EEF3FF,#DBEAFE)" }}>
            <Mail size={28} style={{ color: "#2563EB" }} />
          </div>
          <div>
            <h3 className="text-slate-800 font-extrabold text-lg mb-2">Verificación de identidad</h3>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
              Hemos enviado un código de verificación de 6 dígitos a{" "}
              <span className="font-bold text-slate-700">{user.email}</span>{" "}
              para confirmar tu identidad antes de guardar los cambios en tu perfil.
            </p>
          </div>
          <div className="w-full">
            <label className="text-slate-600 text-sm font-semibold block mb-2">Ingresa el código recibido</label>
            <input type="text" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="_ _ _ _ _ _"
              className="w-full text-center text-2xl font-mono tracking-[0.5em] px-4 py-4 rounded-xl border-2 border-slate-200 text-slate-800 focus:outline-none focus:border-blue-400 focus:ring-2 transition-all" />
            <p className="text-slate-400 text-xs mt-2">Solo números · 6 dígitos</p>
          </div>
          <div className="w-full flex flex-col gap-3">
            <button onClick={handleVerify} disabled={saving || code.length !== 6}
              className="w-full py-3.5 rounded-xl text-white font-semibold flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all"
              style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
              {saving ? <Spin /> : <CheckCircle size={16} />} Verificar y guardar
            </button>
            <button onClick={() => { if (countdown === 0) handleResend(); }}
              disabled={countdown > 0}
              className="w-full py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:border-blue-300 transition-all">
              <RefreshCw size={15} /> {countdown > 0 ? `Reenviar código (${countdown}s)` : "Reenviar código"}
            </button>
            <button onClick={() => setStep("edit")} className="flex items-center justify-center gap-2 text-slate-500 text-sm hover:text-slate-700">
              <ArrowLeft size={14} /> Cancelar verificación
            </button>
          </div>
        </div>
      </Box>
    </Overlay>
  );

  // Paso éxito
  if (step === "done") return (
    <Overlay onClose={onClose}>
      <Box onClose={onClose}>
        <div className="flex flex-col items-center text-center gap-5 py-6">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center bg-green-50">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <div>
            <h3 className="text-slate-800 font-extrabold text-xl mb-2">¡Perfil actualizado!</h3>
            <p className="text-slate-500 text-sm">Tu información se guardó correctamente.</p>
          </div>
          <button onClick={onClose} className="px-8 py-3 rounded-xl text-white font-semibold hover:shadow-lg transition-all"
            style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>Cerrar</button>
        </div>
      </Box>
    </Overlay>
  );

  // Modal principal (perfil + seguridad)
  return (
    <Overlay onClose={onClose}>
      <Box onClose={onClose} wide>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 mb-6">
          {([["perfil", "Mi Perfil"], ...(isAdmin ? [["seguridad", "Seguridad de la cuenta"]] as [MainTab, string][] : [])] as [MainTab, string][]).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t as MainTab)}
              className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all ${tab === t ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
              {t === "seguridad" && <Shield size={14} className="inline mr-1.5 mb-0.5" />}{label}
            </button>
          ))}
        </div>

        {/* ── Tab Perfil ── */}
        {tab === "perfil" && (
          <div>
            {/* Avatar */}
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                  {avatar ? <img src={avatar} alt="avatar" className="w-full h-full object-cover" /> : <span className="text-white font-extrabold text-3xl">{initials}</span>}
                </div>
                <button onClick={() => fileRef.current?.click()}
                  className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center text-slate-500 hover:text-blue-600 shadow-md transition-colors">
                  <Camera size={14} />
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </div>
              <div className="text-slate-500 text-xs capitalize">{user.role} · PLASTEX S.A.</div>
            </div>

            <div className="flex flex-col gap-4">
              <FLD label="Nombre completo" value={name} onChange={setName} />
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">
                  Correo electrónico {!isAdmin && <span className="text-amber-500 text-xs font-normal">(requiere verificación)</span>}
                </label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">
                  Nueva contraseña {!isAdmin && <span className="text-amber-500 text-xs font-normal">(vacío = sin cambio · requiere verificación)</span>}{isAdmin && <span className="text-slate-400 text-xs font-normal">(vacío = sin cambio)</span>}
                </label>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                    className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {sensitiveChanged && !isAdmin && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-2">
                <Mail size={15} className="text-amber-500 flex-shrink-0" />
                <p className="text-amber-700 text-xs">Al guardar se enviará un código a <span className="font-bold">{user.email}</span></p>
              </div>
            )}
            {sensitiveChanged && isAdmin && (
              <div className="mt-4 p-3 bg-green-50 border border-green-100 rounded-xl flex items-center gap-2">
                <ShieldCheck size={15} className="text-green-600 flex-shrink-0" />
                <p className="text-green-700 text-xs font-medium">Como Administrador, los cambios se guardan directamente sin verificación adicional.</p>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-60 transition-all"
                style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
                {saving ? <Spin /> : <CheckCircle size={16} />} Guardar cambios
              </button>
            </div>
          </div>
        )}

        {/* ── Tab Seguridad (solo admin) ── */}
        {tab === "seguridad" && isAdmin && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-100 rounded-xl mb-2">
              <Shield size={18} className="text-blue-600 flex-shrink-0" />
              <p className="text-blue-700 text-sm">Estas opciones solo están disponibles para el <span className="font-bold">Administrador</span>. Todas las acciones quedan registradas en el historial de auditoría.</p>
            </div>

            {/* Restablecer contraseña */}
            <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-amber-50">
                  <RefreshCw size={20} className="text-amber-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-slate-800 font-bold text-base mb-1">Restablecer contraseña</h3>
                  <p className="text-slate-500 text-sm mb-4">Genera una contraseña temporal. El usuario estará obligado a cambiarla en su próximo inicio de sesión.</p>
                  <button onClick={() => setSecModal("resetConfirm")}
                    className="px-4 py-2.5 rounded-xl border border-amber-300 text-amber-700 text-sm font-semibold hover:bg-amber-50 transition-all flex items-center gap-2">
                    <Key size={15} /> Generar contraseña temporal
                  </button>
                </div>
              </div>
            </div>

            {/* Asignar nueva contraseña */}
            <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-blue-50">
                  <Lock size={20} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-slate-800 font-bold text-base mb-1">Asignar nueva contraseña</h3>
                  <p className="text-slate-500 text-sm mb-4">Define directamente una nueva contraseña para este usuario. No se muestra la contraseña actual.</p>
                  <button onClick={() => { setNewPass(""); setConfirmPass(""); setPassError(""); setSecModal("assignForm"); }}
                    className="px-4 py-2.5 rounded-xl border border-blue-300 text-blue-700 text-sm font-semibold hover:bg-blue-50 transition-all flex items-center gap-2">
                    <Lock size={15} /> Asignar nueva contraseña
                  </button>
                </div>
              </div>
            </div>

            {/* Auditoría info */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
              <AlertTriangle size={16} className="text-slate-400 flex-shrink-0 mt-0.5" />
              <p className="text-slate-500 text-xs leading-relaxed">
                Todas las acciones de seguridad se registran automáticamente con el usuario afectado, el administrador que realizó la acción, la fecha y la hora. Las contraseñas nunca se almacenan en el historial.
              </p>
            </div>
          </div>
        )}

        {/* ── Modales de seguridad ── */}

        {/* Confirmar reset */}
        {secModal === "resetConfirm" && (
          <SecOverlay onClose={() => setSecModal(null)}>
            <div className="flex flex-col items-center text-center gap-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center"><AlertTriangle size={28} className="text-amber-500" /></div>
              <div>
                <h3 className="text-slate-800 font-extrabold text-lg mb-2">¿Restablecer contraseña?</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Se generará una <span className="font-bold text-slate-700">contraseña temporal</span> para el usuario <span className="font-bold text-slate-700">{user.name}</span>. Deberá cambiarla en su próximo inicio de sesión.</p>
              </div>
              <div className="flex gap-3 w-full pt-2">
                <button onClick={() => setSecModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
                <button onClick={handleResetConfirm}
                  className="flex-1 py-3 rounded-xl text-white font-semibold text-sm hover:shadow-lg transition-all"
                  style={{ background: "linear-gradient(135deg,#D97706,#B45309)" }}>
                  Confirmar y generar
                </button>
              </div>
            </div>
          </SecOverlay>
        )}

        {/* Mostrar contraseña temporal */}
        {secModal === "resetDone" && (
          <SecOverlay onClose={() => setSecModal(null)}>
            <div className="flex flex-col items-center text-center gap-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center"><CheckCircle size={28} className="text-green-500" /></div>
              <div>
                <h3 className="text-slate-800 font-extrabold text-lg mb-2">Contraseña temporal generada</h3>
                <p className="text-slate-500 text-sm">Comparte esta contraseña con el usuario <span className="font-bold text-slate-700">{user.name}</span> de forma segura.</p>
              </div>
              <div className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                <code className="flex-1 text-slate-800 font-mono text-lg font-bold tracking-wider text-left">{tempPass}</code>
                <button onClick={copyTempPass}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${copied ? "bg-green-100 text-green-700" : "bg-white border border-slate-200 text-slate-600 hover:border-blue-300"}`}>
                  {copied ? <><CheckCircle size={14} /> Copiada</> : <><Copy size={14} /> Copiar</>}
                </button>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl w-full text-left">
                <p className="text-amber-700 text-xs"><span className="font-bold">Importante:</span> esta contraseña solo se muestra una vez. El usuario deberá cambiarla al iniciar sesión.</p>
              </div>
              <button onClick={() => setSecModal(null)}
                className="w-full py-3 rounded-xl text-white font-semibold hover:shadow-lg transition-all"
                style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>Listo</button>
            </div>
          </SecOverlay>
        )}

        {/* Formulario nueva contraseña */}
        {secModal === "assignForm" && (
          <SecOverlay onClose={() => setSecModal(null)}>
            <div className="flex flex-col gap-4">
              <div className="text-center">
                <h3 className="text-slate-800 font-extrabold text-lg mb-1">Asignar nueva contraseña</h3>
                <p className="text-slate-500 text-sm">Para el usuario <span className="font-bold text-slate-700">{user.name}</span></p>
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">Nueva contraseña <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input type={showNew ? "text" : "password"} value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Mínimo 8 caracteres"
                    className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
                  <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">Confirmar contraseña <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input type={showConf ? "text" : "password"} value={confirmPass} onChange={e => setConfirmPass(e.target.value)} placeholder="Repite la contraseña"
                    className="w-full px-4 py-2.5 pr-11 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
                  <button type="button" onClick={() => setShowConf(!showConf)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showConf ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              {passError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl">
                  <AlertTriangle size={14} className="text-red-500 flex-shrink-0" />
                  <span className="text-red-600 text-sm">{passError}</span>
                </div>
              )}
              {newPass.length >= 8 && newPass === confirmPass && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-100 rounded-xl">
                  <CheckCircle size={14} className="text-green-600 flex-shrink-0" />
                  <span className="text-green-700 text-sm font-medium">Las contraseñas coinciden</span>
                </div>
              )}
              <div className="flex gap-3 pt-1">
                <button onClick={() => setSecModal(null)} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Cancelar</button>
                <button onClick={handleAssignConfirm}
                  className="flex-1 py-3 rounded-xl text-white font-semibold text-sm hover:shadow-lg transition-all"
                  style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
                  Continuar
                </button>
              </div>
            </div>
          </SecOverlay>
        )}

        {/* Confirmar asignar */}
        {secModal === "assignConfirm" && (
          <SecOverlay onClose={() => setSecModal("assignForm")}>
            <div className="flex flex-col items-center text-center gap-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center"><Lock size={28} className="text-blue-600" /></div>
              <div>
                <h3 className="text-slate-800 font-extrabold text-lg mb-2">¿Confirmar cambio de contraseña?</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Se asignará la nueva contraseña al usuario <span className="font-bold text-slate-700">{user.name}</span>. Esta acción quedará registrada en el historial de auditoría.</p>
              </div>
              <div className="flex gap-3 w-full pt-2">
                <button onClick={() => setSecModal("assignForm")} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:border-slate-300 transition-all">Volver</button>
                <button onClick={handleAssignDone}
                  className="flex-1 py-3 rounded-xl text-white font-semibold text-sm hover:shadow-lg transition-all"
                  style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>
                  Confirmar
                </button>
              </div>
            </div>
          </SecOverlay>
        )}

        {/* Éxito asignar */}
        {secModal === "assignDone" && (
          <SecOverlay onClose={() => setSecModal(null)}>
            <div className="flex flex-col items-center text-center gap-4 py-2">
              <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center"><CheckCircle size={28} className="text-green-500" /></div>
              <div>
                <h3 className="text-slate-800 font-extrabold text-lg mb-2">¡Contraseña actualizada!</h3>
                <p className="text-slate-500 text-sm">La contraseña del usuario <span className="font-bold text-slate-700">{user.name}</span> fue actualizada correctamente. La acción quedó registrada en auditoría.</p>
              </div>
              <button onClick={() => setSecModal(null)}
                className="w-full py-3 rounded-xl text-white font-semibold hover:shadow-lg transition-all"
                style={{ background: "linear-gradient(135deg,#1B3584,#2563EB)" }}>Listo</button>
            </div>
          </SecOverlay>
        )}

      </Box>
    </Overlay>
  );
}

// ── Helpers de UI ─────────────────────────────────────────────────────────

function Spin() { return <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />; }

function FLD({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-slate-600 text-sm font-semibold block mb-1.5">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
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

function SecOverlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }} onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function Box({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? "max-w-lg" : "max-w-md"} max-h-[90vh] overflow-y-auto`}>
      <div className="flex items-center justify-between px-6 pt-6 pb-0">
        <h2 className="text-slate-800 font-extrabold text-xl">Perfil de Usuario</h2>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-all"><X size={18} /></button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}
