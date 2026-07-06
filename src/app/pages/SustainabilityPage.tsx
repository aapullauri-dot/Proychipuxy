import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { Leaf, Recycle, RefreshCw, Wind, ArrowRight, CheckCircle, Trees, BarChart3 } from "lucide-react";
import { AppPage } from "../lib/types";

interface Props { navigate: (p: AppPage) => void }

const PILLARS = [
  { icon: RefreshCw, title: "Economía Circular", desc: "Diseñamos productos con ciclo de vida extendido y los reincorporamos al proceso productivo al final de su vida útil.", metric: "85%", metricLabel: "material reutilizado" },
  { icon: Leaf, title: "Material PCR", desc: "Incorporamos plástico post-consumo reciclado (PCR) en nuestras formulaciones sin comprometer propiedades mecánicas.", metric: "40%", metricLabel: "contenido PCR promedio" },
  { icon: Recycle, title: "Reciclaje Industrial", desc: "Programa de recolección y reciclaje de residuos plásticos industriales con cobertura en 16 provincias del Ecuador.", metric: "1.200 t", metricLabel: "recicladas al año" },
  { icon: Wind, title: "Reducción de Emisiones", desc: "Plan de reducción de huella de carbono con metas anuales auditadas bajo metodología ISO 14064.", metric: "35%", metricLabel: "reducción en 5 años" },
];

const CERTIFICATIONS = [
  { name: "ISO 14001", desc: "Gestión Ambiental", year: "2019" },
  { name: "GRI Standards", desc: "Reporte de Sostenibilidad", year: "2022" },
  { name: "Programa Nacional de Ecoetiquetado", desc: "INEN Ecuador", year: "2021" },
  { name: "Carbono Neutral Pathway", desc: "Acuerdo Voluntario", year: "2024" },
];

export default function SustainabilityPage({ navigate }: Props) {
  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-24 overflow-hidden" style={{ background: "linear-gradient(135deg, #052E16 0%, #14532D 40%, #16A34A 100%)" }}>
        <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "36px 36px" }} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <span className="text-green-300 text-xs font-bold uppercase tracking-[0.2em] block mb-4">Sostenibilidad</span>
              <h1 className="text-4xl lg:text-6xl font-extrabold text-white mb-5 leading-tight">Plástico Responsable para un Futuro Verde</h1>
              <p className="text-white/70 text-xl leading-relaxed mb-8">Creemos que la industria plástica puede ser parte de la solución ambiental. Nuestra estrategia integra economía circular, materiales reciclados y eficiencia energética.</p>
              <button onClick={() => navigate("contact")} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold hover:scale-105 transition-all" style={{ background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.3)" }}>
                Conocer Más <ArrowRight size={17} />
              </button>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative rounded-2xl overflow-hidden shadow-2xl" style={{ height: "400px" }}>
              <img src="https://images.unsplash.com/photo-1775673301865-11860d27573c?w=800&h=600&fit=crop&auto=format" alt="Planta de reciclaje PLASTEX" className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-2xl font-extrabold text-green-700">Objetivo 2030</div>
                  <div className="text-slate-600 text-sm">Neutralidad de carbono</div>
                </div>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-green-100">
                  <Trees size={28} className="text-green-600" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4 pillars */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-green-600 text-xs font-bold uppercase tracking-[0.2em]">Nuestros Pilares</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-800 mt-3 mb-4">Sostenibilidad en Cada Proceso</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((p, i) => <PillarCard key={p.title} pillar={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-20" style={{ backgroundColor: "#F0F7F4" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-green-600 text-xs font-bold uppercase tracking-[0.2em]">Proceso</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-800 mt-3 mb-4">Cadena Circular PLASTEX</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {["Recolección", "Clasificación", "Procesamiento", "Nuevo Producto"].map((step, i) => (
              <div key={step} className="relative">
                <div className="bg-white rounded-2xl p-6 border border-green-100 shadow-sm text-center">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white font-extrabold text-lg" style={{ background: "linear-gradient(135deg, #16A34A, #15803D)" }}>{i + 1}</div>
                  <h3 className="text-slate-800 font-bold text-base mb-2">{step}</h3>
                  <p className="text-slate-500 text-sm">{["Recolectamos residuos plásticos industriales.", "Clasificamos por tipo y calidad.", "Transformamos en material reciclado.", "Fabricamos nuevos productos PCR."][i]}</p>
                </div>
                {i < 3 && <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-0.5 bg-green-300 z-10" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics band */}
      <section style={{ background: "linear-gradient(135deg, #052E16, #14532D)" }} className="py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { val: "1.200 t", label: "Plástico reciclado por año" },
              { val: "35%", label: "Reducción de emisiones CO₂" },
              { val: "40%", label: "Contenido PCR en productos" },
              { val: "2030", label: "Meta carbono neutro" },
            ].map(m => (
              <div key={m.val}>
                <div className="text-3xl lg:text-4xl font-extrabold text-white mb-2">{m.val}</div>
                <div className="text-green-300 text-sm font-medium">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-green-600 text-xs font-bold uppercase tracking-[0.2em]">Reconocimientos</span>
            <h2 className="text-3xl font-extrabold text-slate-800 mt-3 mb-4">Certificaciones Ambientales</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CERTIFICATIONS.map(c => (
              <div key={c.name} className="bg-white rounded-2xl p-6 border border-green-100 shadow-sm text-center hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-green-50">
                  <CheckCircle size={24} className="text-green-600" />
                </div>
                <div className="text-slate-800 font-extrabold text-base mb-1">{c.name}</div>
                <div className="text-slate-500 text-sm mb-2">{c.desc}</div>
                <div className="text-green-600 text-xs font-bold">Desde {c.year}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function PillarCard({ pillar, index }: { pillar: (typeof PILLARS)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 28 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, delay: index * 0.1 }} className="bg-white rounded-2xl p-6 border border-green-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-green-50">
        <pillar.icon size={22} className="text-green-600" />
      </div>
      <div className="text-3xl font-extrabold text-green-700 mb-0.5">{pillar.metric}</div>
      <div className="text-green-500 text-xs font-semibold mb-3">{pillar.metricLabel}</div>
      <h3 className="text-slate-800 font-bold text-base mb-2">{pillar.title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{pillar.desc}</p>
    </motion.div>
  );
}
