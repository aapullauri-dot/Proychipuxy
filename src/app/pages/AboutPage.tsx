import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { Award, Shield, Users, Globe, CheckCircle, ArrowRight } from "lucide-react";
import { AppPage } from "../lib/types";

interface Props { navigate: (p: AppPage) => void }

const TIMELINE = [
  { year: "1957", title: "Fundación", desc: "PLASTEX nace en Quito como pequeña empresa familiar de manufactura plástica." },
  { year: "1972", title: "Primera expansión", desc: "Inauguramos nuestra primera planta industrial en la Panamericana Norte." },
  { year: "1989", title: "Certificación ISO", desc: "Obtenemos la primera certificación ISO de la industria plástica ecuatoriana." },
  { year: "2001", title: "Línea agrícola", desc: "Lanzamos la línea de cajas agrícolas para el boom exportador de flores y banano." },
  { year: "2010", title: "Sostenibilidad", desc: "Iniciamos el programa de economía circular y uso de materiales PCR reciclados." },
  { year: "2020", title: "Planta 4.0", desc: "Modernización completa con automatización y sistemas de control de calidad digital." },
  { year: "2026", title: "Liderazgo regional", desc: "Posicionados como el fabricante plástico industrial más grande del Ecuador." },
];

const TEAM = [
  { name: "Ing. Roberto Andrade", role: "Gerente General", image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&h=300&fit=crop&auto=format" },
  { name: "Dra. Mónica Salazar", role: "Directora de Operaciones", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&auto=format" },
  { name: "Ing. Carlos Vega", role: "Director de Innovación", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&auto=format" },
  { name: "Lic. Andrea Morales", role: "Directora Comercial", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop&auto=format" },
];

const CERTS = [
  { name: "ISO 9001:2015", cat: "Calidad" },
  { name: "ISO 14001:2015", cat: "Ambiental" },
  { name: "FDA 21 CFR", cat: "Alimentario" },
  { name: "INEN 2506", cat: "Nacional" },
  { name: "BRC Packaging", cat: "Global" },
  { name: "GRI Standards", cat: "Sostenibilidad" },
];

export default function AboutPage({ navigate }: Props) {
  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-24 overflow-hidden" style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 50%, #1B3584 100%)" }}>
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-blue-300 text-xs font-bold uppercase tracking-[0.2em] block mb-4">Nosotros</span>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-white mb-5 leading-tight">67 Años Construyendo<br />la Industria Ecuatoriana</h1>
            <p className="text-white/65 text-xl max-w-2xl mx-auto">PLASTEX es la empresa ecuatoriana de soluciones plásticas industriales con mayor trayectoria, innovación y compromiso con el desarrollo productivo del país.</p>
          </motion.div>
        </div>
      </section>

      {/* Mission / Vision / Values */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {[
              { title: "Misión", icon: "🎯", color: "#2563EB", bg: "#EEF3FF", content: "Proveer soluciones plásticas industriales de alta calidad que impulsen la competitividad de nuestros clientes, con responsabilidad ambiental y compromiso con el Ecuador." },
              { title: "Visión", icon: "🔭", color: "#16A34A", bg: "#F0F7F4", content: "Ser el referente regional de la manufactura plástica sostenible, reconocido por la innovación tecnológica, calidad superior y liderazgo en economía circular." },
              { title: "Valores", icon: "⚡", color: "#7C3AED", bg: "#F5F3FF", content: "Calidad · Integridad · Innovación · Sostenibilidad · Compromiso con el cliente · Responsabilidad ambiental · Desarrollo humano." },
            ].map(item => (
              <div key={item.title} className="rounded-2xl p-8 border" style={{ backgroundColor: item.bg, borderColor: item.color + "25" }}>
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-slate-800 font-extrabold text-xl mb-3" style={{ color: item.color }}>{item.title}</h3>
                <p className="text-slate-600 leading-relaxed">{item.content}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20" style={{ backgroundColor: "#F0F4FB" }}>
        <div className="max-w-5xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">Historia</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-800 mt-3 mb-4">Nuestra Trayectoria</h2>
          </div>
          <div className="relative">
            <div className="absolute left-1/2 -translate-x-0.5 top-0 bottom-0 w-0.5 bg-blue-200 hidden lg:block" />
            <div className="flex flex-col gap-8">
              {TIMELINE.map((item, i) => <TimelineItem key={item.year} item={item} index={i} />)}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">Equipo</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-800 mt-3 mb-4">Nuestro Equipo Directivo</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM.map((member, i) => <TeamCard key={member.name} member={member} index={i} />)}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20" style={{ backgroundColor: "#F0F4FB" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">Calidad</span>
            <h2 className="text-3xl font-extrabold text-slate-800 mt-3 mb-4">Certificaciones y Sellos</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CERTS.map(c => (
              <div key={c.name} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm text-center hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3 bg-blue-50">
                  <Shield size={20} style={{ color: "#1B3584" }} />
                </div>
                <div className="text-slate-800 font-bold text-sm mb-0.5">{c.name}</div>
                <div className="text-blue-600 text-xs font-medium">{c.cat}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function TimelineItem({ item, index }: { item: (typeof TIMELINE)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const isLeft = index % 2 === 0;
  return (
    <motion.div ref={ref} initial={{ opacity: 0, x: isLeft ? -30 : 30 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.6 }} className={`grid lg:grid-cols-2 gap-6 ${isLeft ? "" : "lg:text-right"}`}>
      <div className={`${isLeft ? "lg:pr-12" : "lg:order-2 lg:pl-12"} bg-white rounded-2xl p-6 border border-slate-100 shadow-sm`}>
        <div className="text-blue-600 font-extrabold text-2xl mb-1">{item.year}</div>
        <h3 className="text-slate-800 font-bold text-base mb-2">{item.title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
      </div>
      <div className={`hidden lg:flex items-center ${isLeft ? "justify-start lg:pl-12" : "justify-end lg:pr-12 lg:order-1"}`}>
        <div className="w-4 h-4 rounded-full border-4 border-blue-500 bg-white" />
      </div>
    </motion.div>
  );
}

function TeamCard({ member, index }: { member: (typeof TEAM)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: index * 0.1 }} className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="h-56 overflow-hidden bg-slate-100">
        <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-5 text-center">
        <h3 className="text-slate-800 font-bold text-base">{member.name}</h3>
        <p className="text-blue-600 text-sm font-medium mt-1">{member.role}</p>
      </div>
    </motion.div>
  );
}
