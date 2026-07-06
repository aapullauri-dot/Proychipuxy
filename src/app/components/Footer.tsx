import { Facebook, Instagram, Linkedin, Youtube, Phone, Mail, MapPin, X } from "lucide-react";
import { useState } from "react";
import { AppPage } from "../lib/types";

interface FooterProps { navigate: (p: AppPage) => void }

const LEGAL_CONTENT: Record<string, { title: string; body: string }> = {
  "Política de Privacidad": {
    title: "Política de Privacidad",
    body: `PLASTEX S.A. recopila datos personales (nombre, correo, teléfono) únicamente cuando el usuario los proporciona voluntariamente a través de formularios de contacto. Estos datos se usan exclusivamente para responder consultas y no se comparten con terceros sin consentimiento. Los datos se almacenan en servidores seguros con cifrado TLS. El usuario puede solicitar rectificación o eliminación de sus datos escribiendo a privacidad@plastex.com.ec. Esta política puede actualizarse; notificaremos cambios importantes en nuestro sitio web.`,
  },
  "Términos de Uso": {
    title: "Términos de Uso",
    body: `El acceso y uso del sitio web de PLASTEX S.A. implica la aceptación de estos términos. El contenido (textos, imágenes, logotipos) es propiedad de PLASTEX S.A. y está protegido por derechos de autor. Queda prohibida su reproducción sin autorización escrita. PLASTEX S.A. no se responsabiliza por interrupciones del servicio, errores tipográficos en precios o especificaciones técnicas sin confirmar. Las cotizaciones solicitadas no constituyen un contrato vinculante hasta ser confirmadas por escrito por un representante de la empresa.`,
  },
  "Política de Cookies": {
    title: "Política de Cookies",
    body: `Este sitio utiliza cookies técnicas necesarias para el funcionamiento correcto de la navegación (sesión, preferencias de idioma). No utilizamos cookies de rastreo publicitario de terceros. Las cookies de sesión se eliminan al cerrar el navegador. Puedes desactivar las cookies en la configuración de tu navegador, aunque esto puede afectar la experiencia de uso del sitio. Al continuar navegando, aceptas el uso de cookies técnicas descritas en esta política.`,
  },
};

const SOCIAL_LINKS = [
  { Icon: Facebook,  url: "https://www.facebook.com/plastex.ecuador",  label: "Facebook" },
  { Icon: Instagram, url: "https://www.instagram.com/plastex.ec",       label: "Instagram" },
  { Icon: Linkedin,  url: "https://www.linkedin.com/company/plastex-ec",label: "LinkedIn" },
  { Icon: Youtube,   url: "https://www.youtube.com/@plastexec",         label: "YouTube" },
];

export default function Footer({ navigate }: FooterProps) {
  const [legalModal, setLegalModal] = useState<string | null>(null);

  return (
    <footer style={{ backgroundColor: "#060F24" }}>
      {/* Modal legal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.7)" }} onClick={() => setLegalModal(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-slate-800 font-extrabold text-lg">{LEGAL_CONTENT[legalModal].title}</h2>
              <button onClick={() => setLegalModal(null)} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-all"><X size={18} /></button>
            </div>
            <div className="p-6">
              <p className="text-slate-600 text-sm leading-relaxed">{LEGAL_CONTENT[legalModal].body}</p>
              <p className="text-slate-400 text-xs mt-4">Última actualización: enero 2026 · PLASTEX S.A. · RUC 1790012345001</p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <button onClick={() => navigate("home")} className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}>
                <span className="text-white font-extrabold text-sm">P</span>
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">PLAST<span className="text-blue-400">EX</span></span>
            </button>
            <p className="text-white/55 text-sm leading-relaxed mb-6">
              Empresa ecuatoriana líder en manufactura de soluciones plásticas industriales. Desde 1957 impulsando la industria del Ecuador.
            </p>
            <div className="flex gap-3">
              {SOCIAL_LINKS.map(({ Icon, url, label }) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer" title={label}
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/10 hover:bg-blue-600 transition-colors">
                  <Icon size={16} className="text-white" />
                </a>
              ))}
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-5">Productos</h4>
            {["Pallets Plásticos", "Gavetas Industriales", "Baldes Industriales", "Tanques", "Cajas Agrícolas", "Contenedores IBC"].map(item => (
              <button key={item} onClick={() => navigate("products")} className="block text-white/60 text-sm hover:text-white transition-colors mb-2.5 text-left">{item}</button>
            ))}
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-5">Empresa</h4>
            {([ ["Quiénes Somos", "about"], ["Sostenibilidad", "sustainability"], ["Sectores", "sectors"], ["Tour Virtual", "virtual-tour"], ["Contacto", "contact"] ] as [string, AppPage][]).map(([label, page]) => (
              <button key={page} onClick={() => navigate(page)} className="block text-white/60 text-sm hover:text-white transition-colors mb-2.5 text-left">{label}</button>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-5">Contacto</h4>
            <div className="flex flex-col gap-4 mb-7">
              <a href="https://maps.google.com/?q=Panamericana+Norte+Km+7+Quito+Ecuador" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:opacity-80 transition-opacity">
                <MapPin size={15} className="text-blue-400 mt-0.5 flex-shrink-0" />
                <span className="text-white/60 text-sm">Panamericana Norte Km 7, Quito, Ecuador</span>
              </a>
              <a href="tel:+59322904000" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <Phone size={15} className="text-blue-400 flex-shrink-0" />
                <span className="text-white/60 text-sm">+593 2 290-4000</span>
              </a>
              <a href="mailto:info@plastex.com.ec" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <Mail size={15} className="text-blue-400 flex-shrink-0" />
                <span className="text-white/60 text-sm">info@plastex.com.ec</span>
              </a>
            </div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-3">Certificaciones</h4>
            <div className="flex gap-2 flex-wrap">
              {["ISO 9001", "ISO 14001", "INEN", "FDA"].map(cert => (
                <span key={cert} className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-white/20 text-white/65">{cert}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/35 text-sm">© 2026 PLASTEX S.A. Todos los derechos reservados.</p>
          <div className="flex flex-wrap gap-6 justify-center">
            {["Política de Privacidad", "Términos de Uso", "Política de Cookies"].map(item => (
              <button key={item} onClick={() => setLegalModal(item)} className="text-white/35 text-sm hover:text-white/65 transition-colors">{item}</button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
