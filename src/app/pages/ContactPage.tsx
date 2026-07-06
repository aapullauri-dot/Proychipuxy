import { useState } from "react";
import { api } from "../lib/api";
import { motion } from "motion/react";
import { Phone, Mail, MapPin, Clock, Send, CheckCircle, ArrowRight } from "lucide-react";
import { AppPage } from "../lib/types";

interface Props { navigate: (p: AppPage) => void }

export default function ContactPage({ navigate }: Props) {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", sector: "", message: "" });
  const [sent, setSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.contact.send({
        name: form.name, email: form.email, phone: form.phone,
        company: form.company, subject: form.sector, message: form.message,
      });
      setSent(true);
    } catch (err: any) {
      setError(err.message ?? "Error al enviar. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden" style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 50%, #1B3584 100%)" }}>
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-blue-300 text-xs font-bold uppercase tracking-[0.2em] block mb-4">Contacto</span>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-white mb-5 leading-tight">Hablemos de tu Proyecto</h1>
            <p className="text-white/65 text-xl max-w-xl mx-auto">Nuestro equipo técnico y comercial está listo para asesorarte sin compromiso.</p>
          </motion.div>
        </div>
      </section>

      {/* Contact grid */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-[40%_60%] gap-14">
            {/* Info */}
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
              <h2 className="text-2xl font-extrabold text-slate-800 mb-6">Información de Contacto</h2>
              <div className="flex flex-col gap-5 mb-10">
                {[
                  { icon: Phone, label: "+593 2 290-4000", sub: "Lunes a viernes 8h00 – 17h30", color: "#2563EB" },
                  { icon: Mail, label: "ventas@plastex.com.ec", sub: "Respuesta en menos de 24 horas", color: "#2563EB" },
                  { icon: MapPin, label: "Panamericana Norte Km 7", sub: "Quito, Ecuador — Planta Principal", color: "#16A34A" },
                  { icon: Clock, label: "Lunes a Viernes", sub: "8:00 – 17:30 (hora Ecuador)", color: "#7C3AED" },
                ].map(item => (
                  <div key={item.label} className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-all">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: item.color + "15" }}>
                      <item.icon size={18} style={{ color: item.color }} />
                    </div>
                    <div>
                      <div className="text-slate-800 font-semibold text-sm">{item.label}</div>
                      <div className="text-slate-500 text-xs mt-0.5">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Map placeholder */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm" style={{ height: "220px", background: "linear-gradient(135deg, #EEF3FF, #DBEAFE)" }}>
                <div className="w-full h-full flex items-center justify-center flex-col gap-3">
                  <MapPin size={32} style={{ color: "#2563EB" }} />
                  <div className="text-center">
                    <div className="text-slate-700 font-bold text-sm">PLASTEX S.A.</div>
                    <div className="text-slate-500 text-xs">Panamericana Norte Km 7, Quito</div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Form */}
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.15 }} className="bg-white rounded-2xl border border-slate-100 shadow-lg p-8">
              {sent ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-12">
                  <div className="w-20 h-20 rounded-2xl flex items-center justify-center bg-green-50">
                    <CheckCircle size={40} className="text-green-600" />
                  </div>
                  <h3 className="text-slate-800 font-extrabold text-2xl">¡Mensaje enviado!</h3>
                  <p className="text-slate-500 max-w-sm">Hemos recibido tu solicitud. Un especialista PLASTEX se pondrá en contacto contigo en menos de 24 horas hábiles.</p>
                  <button onClick={() => setSent(false)} className="mt-4 px-6 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:border-blue-300 hover:text-blue-600 transition-all">
                    Enviar otra consulta
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <h3 className="text-slate-800 font-extrabold text-xl mb-2">Formulario de Cotización</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Nombre completo" placeholder="Tu nombre" value={form.name} onChange={v => setForm({ ...form, name: v })} required />
                    <Field label="Empresa" placeholder="Nombre de empresa" value={form.company} onChange={v => setForm({ ...form, company: v })} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Correo electrónico" placeholder="correo@empresa.com" type="email" value={form.email} onChange={v => setForm({ ...form, email: v })} required />
                    <Field label="Teléfono" placeholder="+593 9..." type="tel" value={form.phone} onChange={v => setForm({ ...form, phone: v })} />
                  </div>
                  <div>
                    <label className="text-slate-600 text-sm font-semibold block mb-1.5">Sector Industrial</label>
                    <select value={form.sector} onChange={e => setForm({ ...form, sector: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:border-blue-400 transition-all bg-white">
                      <option value="">Seleccionar sector</option>
                      {["Construcción", "Logística", "Agroindustria", "Industria Alimenticia", "Manufactura", "Otro"].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-600 text-sm font-semibold block mb-1.5">Mensaje / Descripción del proyecto</label>
                    <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Describe tus necesidades industriales, cantidades aproximadas y cualquier requerimiento especial..." rows={5} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all resize-none" required />
                  </div>
                  <button type="submit" className="w-full py-4 rounded-xl text-white font-semibold text-base flex items-center justify-center gap-2 transition-all hover:scale-[1.02] hover:shadow-lg active:scale-95" style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}>
                    <Send size={18} /> Enviar Solicitud de Cotización
                  </button>
                  <p className="text-slate-400 text-xs text-center">Respondemos en menos de 24 horas hábiles · Sin compromiso</p>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Field({ label, placeholder, type = "text", value, onChange, required }: { label: string; placeholder: string; type?: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <div>
      <label className="text-slate-600 text-sm font-semibold block mb-1.5">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all" />
    </div>
  );
}
