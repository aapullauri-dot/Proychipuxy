import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import {
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Play,
  Building2,
  Truck,
  Wheat,
  Utensils,
  Factory,
  Recycle,
  Leaf,
  Users,
  Clock,
  Package,
  Map,
  Shield,
  Award,
  CheckCircle,
  Star,
  Eye,
  Layers,
  RefreshCw,
  Wind,
} from "lucide-react";
import { AppPage } from "../lib/types";

function useCountUp(end: number, duration = 2200, trigger = false): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [end, duration, trigger]);
  return count;
}

const PRODUCTS = [
  { name: "Pallets Plásticos", description: "Resistentes y durables para logística industrial.", image: "https://images.unsplash.com/photo-1586528116022-aeda1613c63d?w=600&h=400&fit=crop&auto=format", tag: "Logística" },
  { name: "Gavetas Industriales", description: "Apilables y ergonómicas para líneas de producción.", image: "https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=600&h=400&fit=crop&auto=format", tag: "Manufactura" },
  { name: "Baldes Industriales", description: "Alta resistencia química con certificación alimenticia.", image: "https://images.unsplash.com/photo-1716191300020-b52dec5b70a8?w=600&h=400&fit=crop&auto=format", tag: "Alimenticio" },
  { name: "Tanques de Almacenamiento", description: "Almacenamiento de líquidos para cualquier industria.", image: "https://images.unsplash.com/photo-1610891015188-5369212db097?w=600&h=400&fit=crop&auto=format", tag: "Almacenamiento" },
  { name: "Cajas Agrícolas", description: "Para cosecha, transporte y poscosecha de productos.", image: "https://images.unsplash.com/photo-1700727448686-b314cb5f9948?w=600&h=400&fit=crop&auto=format", tag: "Agroindustria" },
  { name: "Contenedores IBC", description: "Capacidad industrial para fluidos y granulados a granel.", image: "https://images.unsplash.com/photo-1717386255767-52643970d483?w=600&h=400&fit=crop&auto=format", tag: "Granel" },
];

interface Props {
  navigate: (p: AppPage) => void;
}

export default function HomePage({ navigate }: Props) {
  return (
    <div>
      {/* Hero */}
      <section
        className="relative min-h-screen flex items-center overflow-hidden"
        style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 40%, #1B3584 100%)" }}
      >
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 w-full pt-28 pb-20">
          <div className="grid lg:grid-cols-[58%_42%] gap-10 lg:gap-14 items-center">
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.85 }} className="flex flex-col gap-7">
              <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 w-fit">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-white/85 text-sm font-medium">Empresa Ecuatoriana · Fundada en 1957</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold text-white leading-[1.08] tracking-tight">
                Soluciones Plásticas para la{" "}
                <span style={{ backgroundImage: "linear-gradient(90deg, #60A5FA 0%, #34D399 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                  Industria Ecuatoriana
                </span>
              </h1>
              <p className="text-white/70 text-lg leading-relaxed max-w-lg">
                67 años liderando la manufactura plástica industrial con tecnología de punta, materiales certificados y compromiso con la sostenibilidad.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => navigate("products")} className="group flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold border border-white/30 bg-white/10 backdrop-blur-sm transition-all duration-200 hover:bg-white/20 hover:scale-105 active:scale-95">
                  Ver Productos <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={() => navigate("contact")} className="group flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold transition-all duration-200 hover:scale-105 hover:shadow-xl active:scale-95" style={{ background: "linear-gradient(135deg, #2563EB 0%, #1B3584 100%)" }}>
                  Solicitar Cotización <ChevronRight size={17} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              {/* Virtual tour card */}
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45 }} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-[460px]">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-[60px] h-[60px] rounded-xl overflow-hidden flex-shrink-0 bg-slate-700">
                    <img src="https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=120&h=120&fit=crop&auto=format" alt="Tour Virtual" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-green-400 text-[11px] font-bold uppercase tracking-wider">Nuevo</span>
                      <span className="w-1 h-1 rounded-full bg-white/30" />
                      <span className="text-white/55 text-xs">Tour Virtual 360°</span>
                    </div>
                    <h3 className="text-white font-semibold text-[15px] leading-snug">Conoce nuestras instalaciones desde cualquier lugar</h3>
                  </div>
                </div>
                <p className="text-white/60 text-sm mb-4 leading-relaxed">Recorre nuestra planta, procesos productivos y áreas de reciclaje mediante una experiencia inmersiva en 360°.</p>
                <button onClick={() => navigate("virtual-tour")} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-semibold transition-all duration-200 hover:brightness-110" style={{ background: "linear-gradient(135deg, #2563EB 0%, #1B3584 100%)" }}>
                  <Play size={15} className="fill-white" /> Explorar Planta en 360°
                </button>
                <div className="mt-3 flex items-center justify-center gap-1.5">
                  <Eye size={12} className="text-white/40" />
                  <span className="text-white/45 text-xs">Compatible con PC, móvil y dispositivos VR</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right image */}
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.25 }} className="hidden lg:block">
              <div className="relative rounded-2xl overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.5)]" style={{ height: "620px" }}>
                <img src="https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=900&h=1100&fit=crop&auto=format" alt="Planta industrial PLASTEX" className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(6,15,36,0.15) 0%, transparent 40%, rgba(6,15,36,0.55) 100%)" }} />
                <div className="absolute top-5 right-5 bg-white/95 backdrop-blur-sm rounded-xl p-3.5 shadow-xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50"><Shield size={16} style={{ color: "#1B3584" }} /></div>
                  <div><div className="text-[11px] text-slate-500">Certificación</div><div className="text-sm font-bold text-slate-800">ISO 9001:2015</div></div>
                </div>
                <div className="absolute top-24 left-5 bg-white/95 backdrop-blur-sm rounded-xl p-3.5 shadow-xl flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-green-50"><Leaf size={16} className="text-green-600" /></div>
                  <div><div className="text-[11px] text-slate-500">Material PCR</div><div className="text-sm font-bold text-slate-800">100% Reciclable</div></div>
                </div>
                <div className="absolute bottom-5 right-5 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-xl">
                  <div className="text-3xl font-extrabold text-slate-800">+1.900</div>
                  <div className="text-xs text-slate-500 font-medium">Clientes satisfechos</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-white/40">
          <span className="text-xs font-medium">Descubrir más</span>
          <ChevronDown size={18} className="animate-bounce" />
        </div>
      </section>

      {/* Metrics */}
      <MetricsBand />

      {/* Products */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <SectionHeader eyebrow="Catálogo Industrial" title="Nuestros Productos Destacados" subtitle="Soluciones plásticas de alta ingeniería diseñadas para los más exigentes procesos industriales del Ecuador." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-14">
            {PRODUCTS.map((p, i) => <ProductCard key={p.name} product={p} index={i} onDetails={() => navigate("products")} />)}
          </div>
          <div className="text-center mt-12">
            <button onClick={() => navigate("products")} className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold transition-all hover:scale-105 hover:shadow-lg" style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}>
              Ver Catálogo Completo <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Sectors preview */}
      <section className="py-20 lg:py-24" style={{ backgroundColor: "#F0F4FB" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <SectionHeader eyebrow="Industrias" title="Sectores que Impulsamos" subtitle="Desarrollamos soluciones específicas para cada industria, adaptadas a los retos productivos de cada sector." />
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5 mt-12">
            {[
              { icon: Building2, name: "Construcción", desc: "Encofrados y tuberías para obra civil." },
              { icon: Truck, name: "Logística", desc: "Pallets y sistemas de almacenamiento." },
              { icon: Wheat, name: "Agroindustria", desc: "Cajas para poscosecha y exportación." },
              { icon: Utensils, name: "Alimenticia", desc: "Empaques con certificación FDA." },
              { icon: Factory, name: "Manufactura", desc: "Componentes para líneas de producción." },
            ].map((s, i) => (
              <button key={s.name} onClick={() => navigate("sectors")} className="group text-left bg-white rounded-2xl p-6 border border-slate-100 hover:border-blue-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform" style={{ background: "linear-gradient(135deg, #EEF3FF, #DBEAFE)" }}>
                  <s.icon size={22} style={{ color: "#2563EB" }} />
                </div>
                <h3 className="text-slate-800 font-bold text-base mb-1">{s.name}</h3>
                <p className="text-slate-500 text-sm">{s.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Sustainability preview */}
      <section className="py-20 lg:py-28" style={{ backgroundColor: "#F0F7F4" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <span className="text-green-600 text-xs font-bold uppercase tracking-[0.2em]">Medio Ambiente</span>
              <h2 className="text-3xl lg:text-[2.6rem] font-extrabold text-slate-800 mt-3 mb-5 leading-tight">Comprometidos con la Sostenibilidad</h2>
              <p className="text-slate-500 text-lg leading-relaxed mb-8">Integramos la economía circular en todos nuestros procesos, utilizamos materiales PCR y tenemos metas concretas de carbono neutro para 2030.</p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { icon: RefreshCw, label: "Economía Circular" },
                  { icon: Leaf, label: "Material PCR" },
                  { icon: Recycle, label: "Reciclaje Industrial" },
                  { icon: Wind, label: "Reducción de Residuos" },
                ].map(s => (
                  <div key={s.label} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-green-100">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-green-50"><s.icon size={18} className="text-green-600" /></div>
                    <span className="text-slate-700 text-sm font-semibold">{s.label}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate("sustainability")} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold hover:scale-105 hover:shadow-lg transition-all" style={{ background: "linear-gradient(135deg, #16A34A 0%, #15803D 100%)" }}>
                Ver Nuestro Compromiso <ArrowRight size={17} />
              </button>
            </div>
            <div className="relative rounded-2xl overflow-hidden shadow-xl" style={{ height: "440px" }}>
              <img src="https://images.unsplash.com/photo-1775673301865-11860d27573c?w=800&h=600&fit=crop&auto=format" alt="Sostenibilidad PLASTEX" className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 60%, rgba(6,15,36,0.4) 100%)" }} />
              <div className="absolute bottom-5 left-5 right-5 bg-white/90 backdrop-blur-sm rounded-xl p-4">
                <div className="text-2xl font-extrabold text-green-700 mb-0.5">Objetivo 2030</div>
                <div className="text-slate-600 text-sm">Neutralidad de carbono en toda nuestra cadena productiva</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-20" style={{ background: "linear-gradient(135deg, #0D1B40 0%, #1B3584 100%)" }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-4">¿Listo para optimizar tus procesos industriales?</h2>
          <p className="text-white/65 text-lg mb-8">Solicita una cotización personalizada y nuestro equipo te asesorará sin costo.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button onClick={() => navigate("contact")} className="px-8 py-4 rounded-xl text-white font-semibold transition-all hover:scale-105 hover:shadow-xl" style={{ background: "linear-gradient(135deg, #2563EB 0%, #1e40af 100%)" }}>
              Solicitar Cotización
            </button>
            <button onClick={() => navigate("products")} className="px-8 py-4 rounded-xl text-white font-semibold border border-white/30 bg-white/10 hover:bg-white/20 transition-all hover:scale-105">
              Ver Productos
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ── Shared sub-components ───────────────────────────────────────────────────
function SectionHeader({ eyebrow, title, subtitle, light }: { eyebrow: string; title: string; subtitle: string; light?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="text-center">
      <span className={`text-xs font-bold uppercase tracking-[0.2em] ${light ? "text-blue-300" : "text-blue-600"}`}>{eyebrow}</span>
      <h2 className={`text-3xl lg:text-[2.8rem] font-extrabold mt-3 mb-4 leading-tight ${light ? "text-white" : "text-slate-800"}`}>{title}</h2>
      <p className={`text-lg max-w-2xl mx-auto ${light ? "text-white/65" : "text-slate-500"}`}>{subtitle}</p>
    </motion.div>
  );
}

function MetricItem({ icon: Icon, end, suffix, label, delay }: { icon: React.ElementType; end: number; suffix: string; label: string; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const [cnt, setCnt] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let t: number | null = null;
    const step = (ts: number) => {
      if (!t) t = ts;
      const p = Math.min((ts - t) / 2200, 1);
      setCnt(Math.floor((1 - Math.pow(1 - p, 3)) * end));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, end]);
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay }} className="flex flex-col items-center text-center gap-3">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/10 border border-white/15"><Icon size={24} className="text-white" /></div>
      <div className="text-4xl lg:text-5xl font-extrabold text-white tabular-nums">{cnt.toLocaleString()}{suffix}</div>
      <div className="text-white/65 text-sm font-medium max-w-[160px] leading-snug">{label}</div>
    </motion.div>
  );
}

function MetricsBand() {
  return (
    <section style={{ background: "linear-gradient(135deg, #0D1B40 0%, #1B3584 100%)" }} className="py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
          <MetricItem icon={Clock} end={67} suffix="+" label="Años de experiencia en la industria" delay={0} />
          <MetricItem icon={Users} end={1900} suffix="+" label="Clientes satisfechos a nivel nacional" delay={0.1} />
          <MetricItem icon={Package} end={50} suffix="M+" label="Productos fabricados y entregados" delay={0.2} />
          <MetricItem icon={Map} end={24} suffix="" label="Provincias con cobertura nacional" delay={0.3} />
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product, index, onDetails }: { product: (typeof PRODUCTS)[0]; index: number; onDetails: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 32 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, delay: index * 0.09 }} className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>{product.tag}</span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-slate-800 font-bold text-lg mb-2">{product.name}</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-4">{product.description}</p>
        <button onClick={onDetails} className="group/btn flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
          Ver Detalles <ArrowRight size={15} className="group-hover/btn:translate-x-1 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
}
